const passport = require('passport');
const unzipper = require('unzipper');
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

module.exports = app => {
  app.get('/api/guides', AUTHENTICATE, async (req, res) => {
    const { id } = req.user;
    const { keyword, type, privacy_level, page, limit } = req.query;
    const search_query = keyword ? `%${keyword.toLowerCase()}%` : '';

    if (!type) {
      return res.status(200).send({
        message: `Guide type must be one of the following: "NULL", "CHECKLIST", "PROCEDURE", "AR"`,
      });
    }

    try {
      let total_count;
      let guides_list;
      if (type.toUpperCase() === 'AR') {
        total_count = await query.get_ar_guides_count({
          type: 'AR',
          privacy_level,
          user_id: id,
          keyword: search_query,
        });
        guides_list = await query.get_ar_guides_list({
          type: 'AR',
          privacy_level,
          page,
          limit,
          user_id: id,
          keyword: search_query,
        });
      } else {
        total_count = await query.get_guides_count({
          type,
          privacy_level,
          user_id: id,
          keyword: search_query,
        });
        guides_list = await query.get_guides_list({
          type,
          privacy_level,
          page,
          limit,
          user_id: id,
          keyword: search_query,
        });
      }
      return res.status(200).send({
        page,
        limit,
        results: guides_list.rows,
        total_count: total_count.rows[0].total_count,
      });
    } catch (err) {
      console.log(err);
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

      let resource_id_array = [];
      let thumbnail_url;
      const post_data = JSON.parse(req.body.files);
      const {
        id,
        type,
        title,
        description,
        privacy_level,
        creator_id,
        company_id,
        group_id,
        resource,
      } = post_data;

      try {
        // create new guide
        if (!id) {
          const new_guide = await query.create_guide({
            type,
            title,
            description,
            privacy_level,
            creator_id,
            company_id,
            time_created: new Date().toUTCString(),
            thumbnail_url: null,
          });

          // create guide_history
          const guide_history = await query.create_guide_history({
            guide_id: new_guide.rows[0].id,
            title,
            action: 'add',
            version: null,
            comment: null,
            updated_by: creator_id,
            time_updated: new Date().toUTCString(),
          });

          // create guide group if group_id array exists
          if (group_id) {
            for (const id of group_id) {
              await query.create_guide_group(new_guide.rows[0].id, id);
            }
          }

          // handle resource & file create logic if resource array is not null
          if (resource) {
            for (const data of resource) {
              const {
                company_id,
                creator_id,
                description,
                file_name,
                group_id,
                privacy_level,
                thumbnail_name,
                title,
                type,
                uuid,
              } = data;
              const resource_file = req.files.find(
                ({ filename }) => filename.split('.zip')[0] === uuid
              );

              if (resource_file) {
                // create new resource
                const new_resource = await query.create_resource({
                  company_id,
                  description,
                  file_name,
                  privacy_level,
                  thumbnail_name,
                  title,
                  type,
                  uuid,
                  folder: type,
                  size: resource_file.size,
                  time_updated: new Date().toUTCString(),
                  updator_id: creator_id,
                });
                const new_dir = `${resource_file.destination}/${type}/${uuid}`;
                const new_path_to_zip_file = `${new_dir}/${resource_file.originalname}`;

                // push resource id to resource_id_array
                resource_id_array.push({ id: new_resource.rows[0].id, uuid });

                // add thumbnail_url to guide table if type is ar
                if (type.toLowerCase() === 'ar' && thumbnail_name) {
                  // update guide table thumbnail_url
                  await query.update_guide_thumbnail_url(
                    new_guide.rows[0].id,
                    `./resource/ar/${uuid}/${thumbnail_name}`
                  );
                }

                // create resource group if group_id array exists
                if (group_id) {
                  for (const id of group_id) {
                    await query.create_resource_group(
                      new_resource.rows[0].id,
                      id
                    );
                  }
                }

                // create guide_attach
                await query.create_guide_attach(
                  new_guide.rows[0].id,
                  new_resource.rows[0].id,
                  file_name
                );

                // create guide_attach_history
                await query.create_guide_attach_history(
                  guide_history.rows[0].id,
                  new_resource.rows[0].id
                );

                // move zip file into new_path_to_zip_file
                mv(
                  resource_file.path,
                  new_path_to_zip_file,
                  { mkdirp: true },
                  err => {
                    if (err) {
                      return res.status(200).send({
                        message: 'There was an error while moving the file',
                        error: err,
                      });
                    } else {
                      if (type.toLowerCase() !== 'model') {
                        // unzip zip file if type is not model
                        const stream = fs
                          .createReadStream(new_path_to_zip_file)
                          .pipe(unzipper.Extract({ path: new_dir }));
                        stream.on('close', () => {
                          // delete original zip file
                          fs.unlinkSync(new_path_to_zip_file);
                        });
                      }
                    }
                  }
                );
              }
            }
          }
          return res.status(200).send({
            is_success: true,
            id: new_guide.rows[0].id,
            resource_id: resource_id_array,
          });
        } else {
          // update guide
          await query.modify_guide({
            id,
            type,
            title,
            description,
            privacy_level,
            creator_id,
            company_id,
            time_created: new Date().toUTCString(),
            thumbnail_url,
          });

          // create guide_history
          const guide_history = await query.create_guide_history({
            guide_id: id,
            title,
            action: 'update',
            version: null,
            comment: null,
            updated_by: creator_id,
            time_updated: new Date().toUTCString(),
          });

          // delete old guide_group if group_id is null
          if (!group_id) {
            await query.delete_guide_group(id);
          } else {
            // delete old guide_group & create new guide_group
            await query.delete_guide_group(id);
            for (const g_id of group_id) {
              await query.create_guide_group(id, g_id);
            }
          }

          if (resource) {
            const guide_id = id;
            for (const data of resource) {
              const {
                id,
                company_id,
                creator_id,
                description,
                file_name,
                group_id,
                privacy_level,
                thumbnail_name,
                title,
                type,
                uuid,
              } = data;
              const resource_file = req.files.find(
                ({ filename }) => filename.split('.zip')[0] === uuid
              );
              const new_dir = `${resource_file.destination}/${type}/${uuid}`;
              const new_path_to_zip_file = `${new_dir}/${resource_file.originalname}`;

              if (!id) {
                // create new resource
                const new_resource = await query.create_resource({
                  company_id,
                  description,
                  file_name,
                  privacy_level,
                  thumbnail_name,
                  title,
                  type,
                  uuid,
                  folder: type,
                  size: resource_file.size,
                  time_updated: new Date().toUTCString(),
                  updator_id: creator_id,
                });

                // push resource id to resource_id_array
                resource_id_array.push({ id: new_resource.rows[0].id, uuid });

                // create resource group if group_id array exists
                if (group_id) {
                  for (const id of group_id) {
                    await query.create_resource_group(
                      new_resource.rows[0].id,
                      id
                    );
                  }
                }

                // create guide_attach
                await query.create_guide_attach(
                  guide_id,
                  new_resource.rows[0].id,
                  file_name
                );

                // create guide_attach_history
                await query.create_guide_attach_history(
                  guide_history.rows[0].id,
                  new_resource.rows[0].id
                );
              } else {
                // update resource
                await query.modify_resource({
                  title,
                  description,
                  time_updated: new Date().toUTCString(),
                  privacy_level,
                  id,
                });

                // delete & create new resource group
                if (group_id) {
                  await query.delete_resource_group(id);
                  for (const g_id of group_id) {
                    await query.create_resource_group(id, g_id);
                  }
                }

                const guide_attach = await query.get_attached_resource_id(
                  guide_id
                );
                const guide_attach_resource_id_array = guide_attach.rows.map(
                  ({ attached_resource_id }) => attached_resource_id
                );
                const original_resource_id_array = resource.map(({ id }) => id);
                const resource_id_array_to_delete = guide_attach_resource_id_array.filter(
                  value => !original_resource_id_array.includes(value)
                );

                // delete old attached resource
                for (const id of resource_id_array_to_delete) {
                  await query.delete_attached_resource(guide_id, id);
                }

                // create guide_attach_history
                await query.create_guide_attach_history(
                  guide_history.rows[0].id,
                  id
                );
              }

              // move zip file into new_path_to_zip_file
              mv(
                resource_file.path,
                new_path_to_zip_file,
                { mkdirp: true },
                err => {
                  if (err) {
                    return res.status(200).send({
                      message: 'There was an error while moving the file',
                      error: err,
                    });
                  } else {
                    if (type.toLowerCase() !== 'model') {
                      // unzip zip file if type is not model
                      const stream = fs
                        .createReadStream(new_path_to_zip_file)
                        .pipe(unzipper.Extract({ path: new_dir }));
                      stream.on('close', () => {
                        // delete original zip file
                        fs.unlinkSync(new_path_to_zip_file);
                      });
                    }
                  }
                }
              );
            }
          }
          return res
            .status(200)
            .send({ is_success: true, id, resource_id: resource_id_array });
        }
      } catch (err) {
        return res.status(200).send({ is_success: false });
      }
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
            return {
              path: `./resource/${request.rows[0].url}`,
              uuid: request.rows[0].uuid,
              type: request.rows[0].type,
            };
          })
        );

        // create temporary folder
        fs.mkdirSync(guide_folder);

        for (const file of data) {
          if (file.type === 'model') {
            // copy folder to temporary folder
            fs.copySync(file.path, guide_folder);
          } else {
            // zip resource folder
            await zip(file.path, `${guide_folder}/${file.uuid}.zip`);
          }
        }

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
