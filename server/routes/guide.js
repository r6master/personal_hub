const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const create_attach = require('../utils/create_attach');

module.exports = (app) => {
  app.get('/api/guides', AUTHENTICATE, async (req, res) => {
    const { company_id, id, is_system_admin } = req.user;
    const { page, limit } = req.query;
    try {
      if (is_system_admin) {
        const total_count = await query.get_total_guides_count();
        const guides = await query.get_all_guides_list(page, limit);
        return res.status(200).send({
          page,
          limit,
          results: guides.rows,
          total_count: total_count.rows[0].total_count,
        });
      } else {
        const total_count = await query.get_guide_count(company_id, id);
        const guides_list = await query.get_guides_list(
          company_id,
          id,
          page,
          limit
        );
        const merged_guide = guides_list.rows.reduce((acc, curr) => {
          const removed = acc.filter(({ id }) => id !== curr.id);
          return [...removed, curr];
        }, []);
        return res.status(200).send({
          page,
          limit,
          results: merged_guide,
          total_count: total_count.rows[0].total_count,
        });
      }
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
        attaches: guide_attaches.rows.map((attach) => ({
          ...attach,
          uid: attach.resource_id,
        })),
        steps: await Promise.all(
          merged_steps.map(async (step) => {
            const step_attaches = await query.get_step_attach(step.id);
            return {
              ...step,
              attaches: step_attaches.rows.map((attach) => ({
                ...attach,
                type: attach.type,
                uid: attach.resource_id || attach.guide_id,
                url: attach.guide_id ? '/icon/model.png' : attach.url,
              })),
              tasks: await Promise.all(
                step.tasks.map(async (task) => {
                  const task_actions = await query.get_task_action(task.id);
                  const task_attaches = await query.get_task_attach(task.id);
                  return {
                    ...task,
                    actions: task_actions.rows,
                    attaches: task_attaches.rows.map((attach) => ({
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
          attaches: warning_attaches.rows.map((attach) => ({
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
              actions.forEach(
                async ({ description, report_id, result, sequence, title }) => {
                  const new_action = await query.create_task_action(
                    new_task.rows[0].id,
                    title,
                    description,
                    sequence
                  );
                  report_id &&
                    (await query.create_report_result(
                      report_id,
                      new_step.rows[0].id,
                      new_task.rows[0].id,
                      new_action.rows[0].id,
                      new Date().toUTCString(),
                      result
                    ));
                }
              );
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

  app.get('/api/guide_search', AUTHENTICATE, async (req, res) => {
    try {
      let guide;
      let total_count;
      const { search } = req.query;
      const { company_id, id, is_system_admin } = req.user;
      const search_query = `%${search.toLowerCase()}%`;
      if (is_system_admin) {
        total_count = await query.get_total_guides_search_count(search_query);
        guide = await query.search_all_guides(search_query);
      } else {
        total_count = await query.get_guide_search_count(
          company_id,
          id,
          search_query
        );
        guide = await query.search_guide(company_id, id, search_query);
      }
      return res.status(200).send({
        page: 0,
        results: guide.rows,
        total_count: total_count.rows[0].total_count,
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/assignable_guides', AUTHENTICATE, async (req, res) => {
    try {
      let data;
      let total_count;
      const { id, is_system_admin } = req.user;
      const { page, limit } = req.query;
      if (is_system_admin) {
        total_count = await query.get_total_assignable_guides_count();
        data = await query.get_assignable_guides_list_for_admin(page, limit);
        return res.status(200).send({
          page,
          limit,
          results: data.rows,
          total_count: total_count.rows[0].total_count,
        });
      } else {
        total_count = await query.get_total_assignable_guides_count_for_user(
          id
        );
        data = await query.get_assignable_guides_list_for_user(id, page, limit);
        return res.status(200).send({
          page,
          limit,
          results: data.rows,
          total_count: total_count.rows[0].total_count,
        });
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/assignable_guide_search', AUTHENTICATE, async (req, res) => {
    try {
      let data;
      let total_count;
      const { id, is_system_admin } = req.user;
      const { search } = req.query;
      const search_query = `%${search.toLowerCase()}%`;
      if (is_system_admin) {
        total_count = await query.get_total_assignable_guides_search_count(
          search_query
        );
        data = await query.search_all_assignable_guides(search_query);
        return res.status(200).send({
          page: 0,
          results: data.rows,
          total_count: total_count.rows[0].total_count,
        });
      } else {
        total_count = await query.get_total_assignable_guides_search_count_for_user(
          id,
          search_query
        );
        data = await query.search_assignable_guides_for_user(id, search_query);
        return res.status(200).send({
          page: 0,
          results: data.rows,
          total_count: total_count.rows[0].total_count,
        });
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/assignable_guide', AUTHENTICATE, async (req, res) => {
    const { id } = req.query;
    try {
      const data = await query.get_assignable_guide_detail(id);
      return res.status(200).send(data.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/assigned_guide_users', AUTHENTICATE, async (req, res) => {
    const { id } = req.query;
    try {
      const data = await query.get_assigned_guide_users(id);
      return res.status(200).send(data.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
