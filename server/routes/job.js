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
      console.log(err);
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
      const stepsAndTasks = await query.get_steps_and_tasks(req.query.id);

      const merged_steps = stepsAndTasks.rows.reduce((acc, curr) => {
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
                type: curr.task_type
              }]
              : []
          });
        }
      }, []);

      const data = {
        ...guide.rows[0],
        attach: guide_attach.rows,
        steps: await Promise.all(merged_steps.map(async step => {
          const stepAttach = await query.get_step_attach(step.id);
          return {
            ...step,
            attach: stepAttach.rows,
            hasAttachments: stepAttach.rowCount > 0 ? true : false,
            hasExpectedTime: step.expected_time > 0 ? true : false,
            newAttach: [],
            tasks: await Promise.all(step.tasks.map(async task => {
              const taskAction = await query.get_task_action(task.id);
              const taskAttach = await query.get_task_attach(task.id);
              return {
                ...task,
                actions: taskAction.rows,
                attach: taskAttach.rows,
                hasAttachments: taskAttach.rowCount > 0 ? true : false,
                newAttach: []
              };
            }))
          };
        })),
        selected_tools: guide_tools.rows,
        warning: {
          ...warning.rows[0],
          attach: warning_attach.rows
        }
      };

      return res.status(200).send(data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // app.get('/api/jobs', AUTHENTICATE, async (_req, res) => {
  //   try {
  //     const job_list = await query.get_job_list();
  //     const step_list = await query.get_step_list();
  //     const task_list = await query.get_task_list();
  //     const data = job_list.rows.map(job => ({
  //       ...job,
  //       steps: step_list.rows.filter(({ job_id }) => job_id === job.id).sort((a, b) => a.sequence - b.sequence).map(step => ({
  //         ...step,
  //         tasks: task_list.rows.filter(({ step_id }) => step_id === step.id).sort((a, b) => a.sequence - b.sequence)
  //       }))
  //     }));
  //     return res.status(200).send(data);
  //   } catch (err) {
  //     return res.status(400).send(err);
  //   }
  // });

  // app.get('/api/job', AUTHENTICATE, async (req, res) => {
  //   try {
  //     const job_detail = await query.get_job_detail(req.query.id);
  //     const job_tool = await query.get_job_tool(req.query.id);
  //     const job_attach = job_detail.rows.map(({ attach_title, attach_type, attach_desc, attach_url, resource_id }) => ({ attach_title, attach_type, attach_desc, attach_url, resource_id, uid: attach_url }));
  //     const merged_job = job_detail.rows.reduce((acc, curr) => {
  //       const duplicate = acc.find(item => item.id === curr.id);
  //       const { attach_title, attach_type, attach_desc, attach_url, resource_id, ...withoutAttach } = curr;
  //       return !duplicate ? acc.concat(withoutAttach) : acc;
  //     }, []);

  //     const step_detail = await query.get_step_detail(req.query.id);
  //     const step_attach = step_detail.rows.map(({ attach_title, attach_type, attach_desc, attach_url, resource_id, step_id }) => ({ attach_title, attach_type, attach_desc, attach_url, resource_id, step_id, uid: attach_url }));
  //     const merged_step = step_detail.rows.reduce((acc, curr) => {
  //       const duplicate = acc.find(item => item.id === curr.id);
  //       const { attach_title, attach_type, attach_desc, attach_url, ...withoutAttach } = curr;
  //       return !duplicate ? acc.concat(withoutAttach) : acc;
  //     }, []);

  //     const task_detail = await query.get_task_detail();
  //     const task_actions = await query.get_task_actions();
  //     const task_attach = task_detail.rows.map(({ attach_title, attach_type, attach_desc, attach_url, resource_id, task_id }) => ({ attach_title, attach_type, attach_desc, attach_url, resource_id, task_id, uid: attach_url }));
  //     const merged_task = task_detail.rows.reduce((acc, curr) => {
  //       const duplicate = acc.find(item => item.id === curr.id);
  //       const { attach_title, attach_type, attach_desc, attach_url, ...withoutAttach } = curr;
  //       return !duplicate ? acc.concat(withoutAttach) : acc;
  //     }, []);

  //     const warning_detail = await query.get_warning_detail(req.query.id);
  //     const warning_attach = warning_detail.rows.map(({ attach_title, attach_type, attach_desc, attach_url, resource_id, warning_id }) => ({ attach_title, attach_type, attach_desc, attach_url, resource_id, warning_id, uid: attach_url }));
  //     const merged_warning = warning_detail.rows.reduce((acc, curr) => {
  //       const duplicate = acc.find(item => item.id === curr.id);
  //       const { attach_title, attach_type, attach_desc, attach_url, ...withoutAttach } = curr;
  //       return !duplicate ? acc.concat(withoutAttach) : acc;
  //     }, []);

  //     const data = {
  //       ...merged_job[0],
  //       attach: job_attach,
  //       steps: merged_step.map(step => ({
  //         ...step,
  //         attach: step_attach.filter(({ step_id }) => step_id === step.id),
  //         hasAttachments: step_attach.filter(({ step_id }) => step_id === step.id).length > 0 ? true : false,
  //         hasExpectedTime: step.expected_time > 0 ? true : false,
  //         newAttach: [],
  //         tasks: merged_task.filter(({ step_id }) => step_id === step.id).map(task => ({
  //           ...task,
  //           actions: task_actions.rows.filter(({ task_id }) => task_id === task.id),
  //           attach: task_attach.filter(({ task_id }) => task_id === task.id),
  //           hasAttachments: task_attach.filter(({ task_id }) => task_id === task.id).length > 0 ? true : false,
  //           newAttach: []
  //         }))
  //       })),
  //       selected_tools: job_tool.rows.map(tool => !tool.title
  //         ? {
  //           ...tool,
  //           resource_id: 180,
  //           resource_url: 'etc.png',
  //           title: 'etc'
  //         }
  //         : tool),
  //       warning: merged_warning.map(warning => ({
  //         ...warning,
  //         attach: warning_attach.filter(({ warning_id }) => warning_id === warning.id)
  //       }))[0]
  //     };

  //     return res.status(200).send(data);
  //   } catch (err) {
  //     return res.status(400).send(err);
  //   }
  // });

  app.post('/api/guide', AUTHENTICATE, async (req, res) => {
    try {
      const new_job = await query.create_guide(req.body);
      const new_warning = await query.create_warning(new_job.rows[0].id, req.body.warning_description);

      req.body.tools.forEach(async ({ tool_id, title }) => await query.create_guide_tool(new_job.rows[0].id, tool_id, title));

      req.body.guide_attachments.forEach(async ({ name, type, url }) => {
        const path_to_file = createFile(name, url, type);
        const resource = await createResource(name, type, path_to_file);
        await query.create_guide_attach(new_job.rows[0].id, resource.rows[0].id, name);
      });

      req.body.warning_attachments.forEach(async ({ name, type, url }) => {
        const path_to_file = createFile(name, url, type);
        const resource = await createResource(name, type, path_to_file);
        await query.create_warning_attach(new_warning.rows[0].id, resource.rows[0].id, name);
      });

      req.body.steps.forEach(async ({ title, description, sequence, tasks, expected_time, attach }) => {
        const new_step = await query.create_step(new_job.rows[0].id, title, description, sequence, expected_time);
        attach.forEach(async ({ name, type, url }) => {
          const path_to_file = createFile(name, url, type);
          const resource = await createResource(name, type, path_to_file);
          await query.create_step_attach(new_step.rows[0].id, resource.rows[0].id, name);
        });
        tasks.forEach(async ({ actions, type, title, description, sequence, expected_time, attach }) => {
          const new_task = await query.create_task(new_step.rows[0].id, type, title, description, sequence, expected_time);
          actions.forEach(async ({ title, description, sequence }) => {
            await query.create_task_action(new_task.rows[0].id, title, description, sequence);
          });
          attach.forEach(async ({ name, type, url }) => {
            const path_to_file = createFile(name, url, type);
            const resource = await createResource(name, type, path_to_file);
            await query.create_task_attach(new_task.rows[0].id, resource.rows[0].id, name);
          });
        });
      });

      return res.status(201).send('Job successfully created');
    } catch (err) {
      console.log(err);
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
      await query.delete_job_tool(req.body.id);

      req.body.attach.forEach(async ({ resource_id, title }) => await query.create_guide_attach(req.body.id, resource_id, title));
      req.body.warning_attach.forEach(async ({ resource_id, title }) => await query.create_warning_attach(req.body.warning_id, resource_id, title));
      req.body.tools.forEach(async ({ tool_id, title }) => await query.create_guide_tool(req.body.id, tool_id, title));

      req.body.new_guide_attachments.forEach(async ({ name, type, url }) => {
        const path_to_file = createFile(name, url, type);
        const resource = await createResource(name, type, path_to_file);
        await query.create_guide_attach(req.body.id, resource.rows[0].id, name);
      });

      req.body.new_warning_attachments.forEach(async ({ name, type, url }) => {
        const path_to_file = createFile(name, url, type);
        const resource = await createResource(name, type, path_to_file);
        await query.create_warning_attach(req.body.warning_id, resource.rows[0].id, name);
      });

      req.body.steps.forEach(async ({ attach, description, expected_time, newAttach, sequence, tasks, title }) => {
        const new_step = await query.create_step(req.body.id, title, description, sequence, expected_time);
        attach.forEach(async ({ resource_id, title }) => await query.create_step_attach(new_step.rows[0].id, resource_id, title));
        if (newAttach) {
          newAttach.forEach(async ({ name, type, url }) => {
            const path_to_file = createFile(name, url, type);
            const resource = await createResource(name, type, path_to_file);
            await query.create_step_attach(new_step.rows[0].id, resource.rows[0].id, name);
          });
        }
        tasks.forEach(async ({ actions, attach, description, newAttach, sequence, title, type }) => {
          const new_task = await query.create_task(new_step.rows[0].id, title, description, sequence, type);
          actions.forEach(async ({ title, description, sequence }) => {
            await query.create_task_action(new_task.rows[0].id, title, description, sequence);
          });
          attach.forEach(async ({ resource_id, title }) => await query.create_task_attach(new_task.rows[0].id, resource_id, title));
          if (newAttach) {
            newAttach.forEach(async ({ name, type, url }) => {
              const path_to_file = createFile(name, url, type);
              const resource = await createResource(name, type, path_to_file);
              await query.create_task_attach(new_task.rows[0].id, resource.rows[0].id, name);
            });
          }
        });
      });

      return res.status(200).send('Job successfully modified');
    } catch (err) {
      console.log(err);
      return res.status(400).send(err);
    }
  });

  app.delete('/api/job', AUTHENTICATE, async (req, res) => {
    const { id } = req.body.data;

    try {
      await query.delete_guide(id);
      return res.status(200).send('Job successfully deleted');
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};