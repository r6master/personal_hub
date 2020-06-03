const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const createFile = require('../utils/createFile');
const createResource = require('../utils/createResource');

module.exports = app => {
  app.get('/api/guides', AUTHENTICATE, async (req, res) => {
    try {
      const domain = req.user.email.split('@')[1];
      const data = await query.get_guides_list(domain, req.user.id);
      return res.status(200).send(data.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/guide', AUTHENTICATE, async (req, res) => {
    try {
      const guide = await query.get_guide_detail(req.query.id);
      const guide_attach = await query.get_guide_attach(req.query.id);
      const warning = await query.get_warning(req.query.id);
      const warning_attach = await query.get_warning_attach(req.query.id);
      const guide_tools = await query.get_guide_tool(req.query.id);
      const steps_and_tasks = await query.get_steps_and_tasks(req.query.id);

      const merged_steps = steps_and_tasks.rows.reduce((acc, curr) => {
        const duplicate = acc.find(({ id }) => id === curr.step_id);
        if (duplicate) {
          duplicate.tasks.push({
            description: curr.task_description,
            id: curr.task_id,
            sequence: curr.task_sequence,
            title: curr.task_title,
            type: curr.task_type
          });
          return acc;
        } else {
          return acc.concat({
            description: curr.step_description,
            expected_time: curr.expected_time,
            guide_id: curr.guide_id,
            id: curr.step_id,
            sequence: curr.step_sequence,
            title: curr.step_title,
            tasks: curr.task_sequence
              ? [{
                description: curr.task_description,
                id: curr.task_id,
                sequence: curr.task_sequence,
                title: curr.task_title,
                type: curr.task_type || 'NONE'
              }]
              : []
          });
        }
      }, []);

      const data = {
        ...guide.rows[0],
        attach: guide_attach.rows,
        attach_from_server: [],
        guide_tools: guide_tools.rows.map(tool => tool.resource_url
          ? tool
          : {
            guide_id: tool.guide_id,
            title: tool.title,
            tool_id: tool.tool_id,
            resource_url: 'image/etc/etc.png',
            tool_type: 'Etc'
          }),
        new_attach: [],
        steps: await Promise.all(merged_steps.map(async step => {
          const step_attach = await query.get_step_attach(step.id);
          return {
            ...step,
            attach: step_attach.rows,
            new_attach: [],
            tasks: await Promise.all(step.tasks.map(async task => {
              const task_action = await query.get_task_action(task.id);
              const task_attach = await query.get_task_attach(task.id);
              return {
                ...task,
                actions: task_action.rows,
                attach: task_attach.rows,
                new_attach: []
              };
            }))
          };
        })),
        warning: {
          ...warning.rows[0],
          attach: warning_attach.rows,
          attach_from_server: [],
          new_attach: []
        }
      };

      return res.status(200).send(data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/guide', AUTHENTICATE, async (req, res) => {
    try {
      const new_job = await query.create_guide(req.body);
      const new_warning = await query.create_warning(new_job.rows[0].id, req.body.warning_description);

      req.body.attach_from_server.forEach(async ({ resource_id, title }) => await query.create_guide_attach(new_job.rows[0].id, resource_id, title));
      req.body.warning_attach_from_server.forEach(async ({ resource_id, title }) => await query.create_warning_attach(new_warning.rows[0].id, resource_id, title));
      req.body.guide_tools.forEach(async ({ tool_id, title }) => await query.create_guide_tool(new_job.rows[0].id, tool_id, title));

      req.body.attach.forEach(async ({ company_id, description, name, privacy_level, time_updated, type, updator_id, url }) => {
        const path_to_file = createFile(name, url, type);
        const resource = await createResource(company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file);
        await query.create_guide_attach(new_job.rows[0].id, resource.rows[0].id, name);
      });

      req.body.warning_attach.forEach(async ({ company_id, description, name, privacy_level, time_updated, type, updator_id, url }) => {
        const path_to_file = createFile(name, url, type);
        const resource = await createResource(company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file);
        await query.create_warning_attach(new_warning.rows[0].id, resource.rows[0].id, name);
      });

      req.body.steps.forEach(async ({ attach, attach_from_server, description, expected_time, sequence, tasks, title }) => {
        const new_step = await query.create_step(new_job.rows[0].id, title, description, sequence, expected_time);
        attach_from_server.forEach(async ({ resource_id, name }) => await query.create_step_attach(new_step.rows[0].id, resource_id, name));
        attach.forEach(async ({ company_id, description, name, privacy_level, time_updated, type, updator_id, url }) => {
          const path_to_file = createFile(name, url, type);
          const resource = await createResource(company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file);
          await query.create_step_attach(new_step.rows[0].id, resource.rows[0].id, name);
        });
        tasks.forEach(async ({ actions, attach, attach_from_server, description, expected_time, sequence, title, type }) => {
          const new_task = await query.create_task(new_step.rows[0].id, type, title, description, sequence, expected_time);
          actions.forEach(async ({ title, description, sequence }) => {
            await query.create_task_action(new_task.rows[0].id, title, description, sequence);
          });
          attach_from_server.forEach(async ({ resource_id, name }) => await query.create_task_attach(new_task.rows[0].id, resource_id, name));
          attach.forEach(async ({ company_id, description, name, privacy_level, time_updated, type, updator_id, url }) => {
            const path_to_file = createFile(name, url, type);
            const resource = await createResource(company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file);
            await query.create_task_attach(new_task.rows[0].id, resource.rows[0].id, name);
          });
        });
      });

      return res.status(201).send('Guide successfully created');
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

      req.body.attach.forEach(async ({ resource_id, title }) => await query.create_guide_attach(req.body.id, resource_id, title));
      req.body.warning_attach.forEach(async ({ resource_id, title }) => await query.create_warning_attach(req.body.warning_id, resource_id, title));
      req.body.guide_tools.forEach(async ({ tool_id, title }) => await query.create_guide_tool(req.body.id, tool_id, title));

      req.body.new_attach.forEach(async ({ company_id, description, name, privacy_level, time_updated, type, updator_id, url }) => {
        const path_to_file = createFile(name, url, type);
        const resource = await createResource(company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file);
        await query.create_guide_attach(req.body.id, resource.rows[0].id, name);
      });

      req.body.new_warning_attach.forEach(async ({ company_id, description, name, privacy_level, time_updated, type, updator_id, url }) => {
        const path_to_file = createFile(name, url, type);
        const resource = await createResource(company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file);
        await query.create_warning_attach(req.body.warning_id, resource.rows[0].id, name);
      });

      req.body.steps.forEach(async ({ attach, description, expected_time, new_attach, sequence, tasks, title }) => {
        const new_step = await query.create_step(req.body.id, title, description, sequence, expected_time);
        attach.forEach(async ({ resource_id, title }) => await query.create_step_attach(new_step.rows[0].id, resource_id, title));
        if (new_attach) {
          new_attach.forEach(async ({ company_id, description, name, privacy_level, time_updated, type, updator_id, url }) => {
            const path_to_file = createFile(name, url, type);
            const resource = await createResource(company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file);
            await query.create_step_attach(new_step.rows[0].id, resource.rows[0].id, name);
          });
        }
        tasks.forEach(async ({ actions, attach, description, new_attach, sequence, title, type }) => {
          const new_task = await query.create_task(new_step.rows[0].id, type, title, description, sequence);
          actions.forEach(async ({ title, description, sequence }) => {
            await query.create_task_action(new_task.rows[0].id, title, description, sequence);
          });
          attach.forEach(async ({ resource_id, title }) => await query.create_task_attach(new_task.rows[0].id, resource_id, title));
          if (new_attach) {
            new_attach.forEach(async ({ company_id, description, name, privacy_level, time_updated, type, updator_id, url }) => {
              const path_to_file = createFile(name, url, type);
              const resource = await createResource(company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file);
              await query.create_task_attach(new_task.rows[0].id, resource.rows[0].id, name);
            });
          }
        });
      });

      return res.status(200).send('Guide successfully modified');
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/guide', AUTHENTICATE, async (req, res) => {
    const { id } = req.body.data;

    try {
      await query.delete_guide(id);
      return res.status(200).send('Guide successfully deleted');
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};