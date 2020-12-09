const passport = require('passport');
const { zip } = require('zip-a-folder');
const fs = require('fs-extra');
const query = require('../query');
const mv = require('mv');
const multer = require('multer');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, './resource');
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  },
});
const upload = multer({ storage }).array('files');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const create_attach = require('../utils/create_attach');
const create_file = require('../utils/create_file');

module.exports = app => {
  app.get('/api/guides', AUTHENTICATE, async (req, res) => {
    const { id } = req.user;
    const { keyword, type, page, limit } = req.query;
    const search_query = keyword ? `%${keyword.toLowerCase()}%` : '';

    if (!type) {
      return res.status(200).send({
        message: `Guide type must be either "NULL", "CHECKLIST", "PROCEDURE", or "AR"`,
      });
    }

    try {
      const total_count = await query.get_guides_count({
        type,
        user_id: id,
        keyword: search_query,
      });
      const guides_list = await query.get_guides_list({
        type,
        page,
        limit,
        user_id: id,
        keyword: search_query,
      });
      return res.status(200).send({
        page,
        limit,
        results: guides_list.rows,
        total_count: total_count.rows[0].total_count,
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/guide', AUTHENTICATE, async (req, res) => {
    try {
      const guide_detail = await query.get_guide_detail(
        req.query.id,
        req.user.id
      );
      const guide_attaches = await query.get_guide_attach(req.query.id);
      const warning = await query.get_warning(req.query.id);
      const warning_attaches = await query.get_warning_attach(req.query.id);
      const tools = await query.get_guide_tool(req.query.id);
      const steps_and_tasks = await query.get_steps_and_tasks(req.query.id);

      const merged_steps = steps_and_tasks.rows.reduce((acc, curr) => {
        const duplicate = acc.find(({ id }) => id === curr.step_id);
        if (duplicate) {
          duplicate.tasks.push({
            description: curr.task_description,
            id: curr.task_id,
            is_mandatory: curr.is_mandatory,
            sequence: curr.task_sequence,
            title: curr.task_title,
            type: curr.task_type,
          });
          return acc;
        } else {
          return acc.concat({
            description: curr.step_description,
            expected_time: curr.expected_time,
            id: curr.step_id,
            sequence: curr.step_sequence,
            title: curr.step_title,
            tasks: curr.task_sequence
              ? [
                  {
                    description: curr.task_description,
                    id: curr.task_id,
                    is_mandatory: curr.is_mandatory,
                    sequence: curr.task_sequence,
                    title: curr.task_title,
                    type: curr.task_type || 'NONE',
                  },
                ]
              : [],
          });
        }
      }, []);

      const data = {
        ...guide_detail.rows[0],
        attaches: guide_attaches.rows.map(attach => ({
          ...attach,
          uid: attach.resource_id,
        })),
        steps: await Promise.all(
          merged_steps.map(async step => {
            const step_attaches = await query.get_step_attach(step.id);
            return {
              ...step,
              attaches: step_attaches.rows.map(attach => ({
                ...attach,
                type: attach.type,
                uid: attach.resource_id || attach.guide_id,
                url: attach.guide_id ? '/icon/model.png' : attach.url,
              })),
              tasks: await Promise.all(
                step.tasks.map(async task => {
                  const task_actions = await query.get_task_action_for_checklist(
                    task.id
                  );
                  const task_attaches = await query.get_task_attach(task.id);
                  return {
                    ...task,
                    actions: task_actions.rows,
                    attaches: task_attaches.rows.map(attach => ({
                      ...attach,
                      type: attach.type,
                      uid: attach.resource_id || attach.guide_id,
                      url: attach.guide_id ? '/icon/model.png' : attach.url,
                    })),
                  };
                })
              ),
            };
          })
        ),
        tools: tools.rows.map(
          ({ tool_id, guide_id, title, tool_type, url }) => ({
            guide_id,
            title,
            id: tool_id,
            type: tool_type ? tool_type : 'Etc',
            url: tool_id ? url : 'image/etc/etc.png',
          })
        ),
        warning: {
          ...warning.rows[0],
          attaches: warning_attaches.rows.map(attach => ({
            ...attach,
            uid: attach.resource_id,
          })),
        },
      };

      return res.status(200).send(data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/guide', AUTHENTICATE, async (req, res) => {
    try {
      const new_guide = await query.create_guide(req.body);
      const new_warning = await query.create_warning(
        new_guide.rows[0].id,
        req.body.warning_description
      );

      create_attach(req.body.attaches, 'guide', new_guide.rows[0].id);
      create_attach(req.body.warning_attach, 'warning', new_warning.rows[0].id);

      req.body.tools.forEach(
        async ({ id, title }) =>
          await query.create_guide_tool(new_guide.rows[0].id, id, title)
      );
      req.body.steps.forEach(
        async ({
          attaches,
          description,
          expected_time,
          sequence,
          step_index,
          tasks,
          title,
        }) => {
          const new_step = await query.create_step(
            new_guide.rows[0].id,
            title,
            description,
            sequence,
            expected_time
          );
          create_attach(attaches, 'step', new_step.rows[0].id, step_index);
          tasks.forEach(
            async ({
              actions,
              attaches,
              description,
              is_mandatory,
              sequence,
              title,
              type,
            }) => {
              const new_task = await query.create_task(
                new_step.rows[0].id,
                type,
                title,
                description,
                sequence,
                step_index,
                is_mandatory
              );
              create_attach(attaches, 'task', new_task.rows[0].id, step_index);
              actions.forEach(async ({ description, sequence, title }) => {
                await query.create_task_action(
                  new_task.rows[0].id,
                  title,
                  description,
                  sequence
                );
              });
            }
          );
        }
      );

      return res.status(201).send(new_guide.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/guide', AUTHENTICATE, async (req, res) => {
    try {
      await query.modify_guide(req.body);
      await query.modify_warning(req.body.id, req.body.warning_description);
      await query.delete_guide_attach(req.body.id);
      await query.delete_warning_attach(req.body.warning_id);
      await query.delete_step(req.body.id);
      await query.delete_guide_tool(req.body.id);

      create_attach(req.body.attaches, 'guide', req.body.id);
      create_attach(req.body.warning_attach, 'warning', req.body.warning_id);

      req.body.tools.forEach(
        async ({ id, title }) =>
          await query.create_guide_tool(req.body.id, id, title)
      );
      req.body.steps.forEach(
        async ({
          attaches,
          description,
          expected_time,
          sequence,
          tasks,
          title,
        }) => {
          const new_step = await query.create_step(
            req.body.id,
            title,
            description,
            sequence,
            expected_time
          );
          create_attach(attaches, 'step', new_step.rows[0].id);
          tasks.forEach(
            async ({
              actions,
              attaches,
              description,
              is_mandatory,
              sequence,
              title,
              type,
            }) => {
              const new_task = await query.create_task(
                new_step.rows[0].id,
                type,
                title,
                description,
                sequence,
                is_mandatory
              );
              create_attach(attaches, 'task', new_task.rows[0].id);
              actions.forEach(async ({ description, sequence, title }) => {
                await query.create_task_action(
                  new_task.rows[0].id,
                  title,
                  description,
                  sequence
                );
              });
            }
          );
        }
      );

      return res.status(200).send({
        message: 'Guide successfully modified',
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/guide', AUTHENTICATE, async (req, res) => {
    const { id } = req.body.data;

    try {
      await query.delete_guide(id);
      return res.status(200).send({
        message: 'Guide successfully deleted',
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/ar_guide_info', AUTHENTICATE, async (req, res) => {
    try {
      const ar_guide_data = await query.get_ar_guide_uuid(req.query.guide_id);
      return res.status(200).send(ar_guide_data.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/attachable_guide', AUTHENTICATE, async (req, res) => {
    try {
      const { privacy_level, company_id, group_id } = req.query;
      const attachable_guide = await query.get_attachable_guide(
        privacy_level,
        company_id,
        group_id
      );
      return res.status(200).send(attachable_guide.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // API FOR ZINNOSTUDIO & ZINNOVIEW
  app.post('/api/publish_guide', AUTHENTICATE, async (req, res) => {
    upload(req, res, async err => {
      if (err instanceof multer.MulterError) {
        return res
          .status(400)
          .send('Multer error has occured while trying to upload');
      } else if (err) {
        return res
          .status(400)
          .send('Unknown error has occurred while trying to upload');
      }
      let thumbnail_url;
      const {
        guide_id,
        type,
        title,
        description,
        privacy_level,
        creator_id,
        company_id,
        thumbnail,
        group_id,
        resource,
      } = req.body;
      // console.log('FILES:', req.files);
      const resource_json = JSON.parse(`"${req.body.resource}"`);
      console.log(resource_json);
      return res.status(200).send('ok');
      // try {
      //   if (JSON.parse(thumbnail)) {
      //     const { folder, uuid, file_name } = await create_file(thumbnail);
      //     thumbnail_url = `${folder}/${uuid}/${file_name}`;
      //   } else {
      //     thumbnail_url = null;
      //   }

      //   if (JSON.parse(guide_id)) {
      //     // update guide
      //     await query.modify_guide({
      //       type,
      //       title,
      //       description,
      //       privacy_level,
      //       creator_id,
      //       company_id,
      //       time_created: new Date().toUTCString(),
      //       thumbnail_url,
      //       id: guide_id,
      //     });

      //     if (JSON.parse(group_id)) {
      //       await query.delete_guide_group(guide_id);
      //       group_id.forEach(
      //         async group_id =>
      //           await query.create_guide_group(guide_id, group_id)
      //       );
      //     }
      //   } else {
      //     // create new guide
      //     const new_guide = await query.create_guide({
      //       type,
      //       title,
      //       description,
      //       privacy_level,
      //       creator_id,
      //       company_id,
      //       time_created: new Date().toUTCString(),
      //       thumbnail_url,
      //     });

      //     // create guide group if group_id array exists
      //     if (JSON.parse(group_id)) {
      //       const { id } = new_guide.rows[0];
      //       group_id.forEach(
      //         async group_id => await query.create_guide_group(id, group_id)
      //       );
      //     }
      //   }
      //   return res.status(200).send('success');
      // } catch (err) {
      //   console.log(err);
      //   return res.status(200).send('fail');
      // }
    });
  });

  app.get('/api/download_guide', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_guide_attach(req.query.id);

      if (request.rowCount > 0) {
        const guide_folder = `./resource/${req.query.id}`;
        const guide_resources = request.rows.map(
          ({ resource_id }) => resource_id
        );
        const data = await Promise.all(
          guide_resources.map(async id => {
            const request = await query.get_resource_folder_path(id);
            return `./resource/${request.rows[0].url}`;
          })
        );

        // create temporary folder
        fs.mkdirSync(guide_folder);

        data.forEach(url => {
          try {
            // copy resource folder into the temporary folder
            fs.copySync(url, guide_folder);
          } catch (error) {
            console.error(err);
          }
        });

        // zip temporary folder
        await zip(guide_folder, `${guide_folder}.zip`);
        return res.status(200).download(`${guide_folder}.zip`, err => {
          if (err) {
            console.err(err);
          } else {
            // remove temporary folder & zip file
            fs.unlinkSync(`${guide_folder}.zip`);
            fs.rmdirSync(guide_folder, { recursive: true });
          }
        });
      } else {
        return res.status(200).send({
          message: 'Selected guide does not contain any resource(s)',
        });
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/guide_accessible_user', AUTHENTICATE, async (req, res) => {
    const { guide_id, keyword } = req.query;

    if (!guide_id) {
      return res.status(200).send({ message: 'Guide ID is required' });
    }

    try {
      const users_list = await query.get_accessible_user_list(guide_id);
      const result = users_list.rows.filter(({ first_name }) =>
        first_name.toLowerCase().includes(keyword)
      );
      return res.status(200).send(result);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
