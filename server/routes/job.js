const passport = require('passport');
const { v4: uuidv4 } = require('uuid');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const fs = require('fs');
const mv = require('mv');
const multer = require('multer');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, './client/public/resource');
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage }).any();

module.exports = app => {
  app.get('/api/jobs', AUTHENTICATE, async (_req, res) => {
    try {
      const job_list = await query.get_job_list();
      const step_list = await query.get_step_list();
      const task_list = await query.get_task_list();
      const data = job_list.rows.map(job => ({
        ...job,
        steps: step_list.rows.filter(({ job_id }) => job_id === job.id).sort((a, b) => a.sequence - b.sequence).map(step => ({
          ...step,
          tasks: task_list.rows.filter(({ step_id }) => step_id === step.id).sort((a, b) => a.sequence - b.sequence)
        }))
      }));
      return res.status(200).send(data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/job', AUTHENTICATE, async (req, res) => {
    try {
      const job_detail = await query.get_job_detail(req.query.id);
      const job_attach = job_detail.rows.map(({ attach_title, attach_type, attach_desc, attach_url, resource_id }) => ({ attach_title, attach_type, attach_desc, attach_url, resource_id, uid: attach_url }));
      const job_tool = await query.get_job_tool(req.query.id);
      const merged_job = job_detail.rows.reduce((acc, curr) => {
        const duplicate = acc.find(item => item.id === curr.id);
        const { attach_title, attach_type, attach_desc, attach_url, resource_id, ...withoutAttach } = curr;
        return !duplicate ? acc.concat(withoutAttach) : acc;
      }, []);

      const step_detail = await query.get_step_detail(req.query.id);
      const step_attach = step_detail.rows.map(({ attach_title, attach_type, attach_desc, attach_url, resource_id, step_id }) => ({ attach_title, attach_type, attach_desc, attach_url, resource_id, step_id, uid: attach_url }));
      const merged_step = step_detail.rows.reduce((acc, curr) => {
        const duplicate = acc.find(item => item.id === curr.id);
        const { attach_title, attach_type, attach_desc, attach_url, ...withoutAttach } = curr;
        return !duplicate ? acc.concat(withoutAttach) : acc;
      }, []);

      const task_detail = await query.get_task_detail();
      const task_actions = await query.get_task_actions();
      const task_attach = task_detail.rows.map(({ attach_title, attach_type, attach_desc, attach_url, resource_id, task_id }) => ({ attach_title, attach_type, attach_desc, attach_url, resource_id, task_id, uid: attach_url }));
      const merged_task = task_detail.rows.reduce((acc, curr) => {
        const duplicate = acc.find(item => item.id === curr.id);
        const { attach_title, attach_type, attach_desc, attach_url, ...withoutAttach } = curr;
        return !duplicate ? acc.concat(withoutAttach) : acc;
      }, []);

      const warning_detail = await query.get_warning_detail(req.query.id);
      const warning_attach = warning_detail.rows.map(({ attach_title, attach_type, attach_desc, attach_url, resource_id, warning_id }) => ({ attach_title, attach_type, attach_desc, attach_url, resource_id, warning_id, uid: attach_url }));
      const merged_warning = warning_detail.rows.reduce((acc, curr) => {
        const duplicate = acc.find(item => item.id === curr.id);
        const { attach_title, attach_type, attach_desc, attach_url, ...withoutAttach } = curr;
        return !duplicate ? acc.concat(withoutAttach) : acc;
      }, []);

      const data = {
        ...merged_job[0],
        attach: job_attach,
        steps: merged_step.map(step => ({
          ...step,
          attach: step_attach.filter(({ step_id }) => step_id === step.id),
          tasks: merged_task.filter(({ step_id }) => step_id === step.id).map(task => ({
            ...task,
            actions: task_actions.rows.filter(({ task_id }) => task_id === task.id),
            attach: task_attach.filter(({ task_id }) => task_id === task.id)
          }))
        })),
        selected_tools: job_tool.rows.map(tool => !tool.title
          ? {
            ...tool,
            resource_id: 180,
            resource_url: 'etc.png',
            title: 'etc'
          }
          : tool),
        warning: merged_warning.map(warning => ({
          ...warning,
          attach: warning_attach.filter(({ warning_id }) => warning_id === warning.id)
        }))[0]
      };

      return res.status(200).send(data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/job', AUTHENTICATE, async (req, res) => {
    upload(req, res, async err => {
      if (err instanceof multer.MulterError) {
        return res.status(500).send('Multer error has occured while trying to upload');
      } else if (err) {
        return res.status(500).send('Unknown error has occurred while trying to upload');
      }

      try {
        const json_data = JSON.parse(req.body.data);
        const form_data = {
          ...json_data,
          attachments: req.files.filter(({ fieldname }) => fieldname === 'job_attachments'),
          warning_attachments: req.files.filter(({ fieldname }) => fieldname === 'warning_attachments'),
          steps: json_data.steps.map(step => ({
            ...step,
            attachments: req.files.filter(({ fieldname }) => fieldname === `step_${step.sequence}_attachments`),
            tasks: step.tasks.map(task => ({
              ...task,
              attachments: req.files.filter(({ fieldname }) => fieldname === `step_${step.sequence}_task_${task.sequence}_attachments`)
            }))
          }))
        };

        const new_job = await query.create_job(json_data);
        const new_warning = await query.create_warning(new_job.rows[0].id, json_data.warning_title, json_data.warning_description);

        json_data.tools.forEach(async ({ tool_id, description }) => await query.create_job_tool(new_job.rows[0].id, tool_id, description));

        [...form_data.attachments, ...form_data.warning_attachments].forEach(async ({ fieldname, mimetype, originalname, path }) => {
          const fileType = mimetype.split('/')[0];
          const fileExtension = originalname.split('.')[1];
          const dir = `client/public/resource/${fileType}`;
          const uuid = uuidv4();
          const newFileName = `${uuid}.${fileExtension}`;
          const newPath = `${dir}/${newFileName}`;
          const resource = await query.create_resource(originalname, fileType, '', newFileName);

          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }

          mv(path, newPath, async err => {
            if (err) {
              fs.unlinkSync(path);
              return res.status(500).send(err);
            }
          });

          if (fieldname === 'job_attachments') {
            await query.create_job_attach(new_job.rows[0].id, resource.rows[0].id, false);
          }

          if (fieldname === 'warning_attachments') {
            await query.create_warning_attach(new_warning.rows[0].id, resource.rows[0].id, false);
          }
        });

        form_data.steps.forEach(async ({ attachments, description, expected_time, sequence: stepSequence, tasks, title }) => {
          const new_step = await query.create_step(new_job.rows[0].id, title, description, stepSequence, expected_time);

          attachments.forEach(async ({ mimetype, originalname, path }) => {
            const fileType = mimetype.split('/')[0];
            const fileExtension = originalname.split('.')[1];
            const dir = `client/public/resource/${fileType}`;
            const uuid = uuidv4();
            const newFileName = `${uuid}.${fileExtension}`;
            const newPath = `${dir}/${newFileName}`;
            const resource = await query.create_resource(originalname, fileType, '', newFileName);
            await query.create_step_attach(new_step.rows[0].id, resource.rows[0].id, false);

            if (!fs.existsSync(dir)) {
              fs.mkdirSync(dir, { recursive: true });
            }

            mv(path, newPath, async err => {
              if (err) {
                fs.unlinkSync(path);
                return res.status(400).send(err);
              }
            });
          });

          tasks.forEach(async ({ actions, attachments, description, expected_time, sequence: taskSequence, title, type }) => {
            const new_task = await query.create_task(new_step.rows[0].id, type, title, description, taskSequence, expected_time);

            attachments.forEach(async ({ mimetype, originalname, path }) => {
              const fileType = mimetype.split('/')[0];
              const fileExtension = originalname.split('.')[1];
              const dir = `client/public/resource/${fileType}`;
              const uuid = uuidv4();
              const newFileName = `${uuid}.${fileExtension}`;
              const newPath = `${dir}/${newFileName}`;
              const resource = await query.create_resource(originalname, fileType, '', newFileName);
              await query.create_task_attach(new_task.rows[0].id, resource.rows[0].id, false);

              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }

              mv(path, newPath, async err => {
                if (err) {
                  fs.unlinkSync(path);
                  return res.status(400).send(err);
                }
              });
            });

            actions.forEach(async ({ description, sequence: actionSequence, title }) => {
              await query.create_task_action(new_task.rows[0].id, title, description, actionSequence);
            });
          });
        });

        return res.status(201).send('Job successfully created');
      } catch (err) {
        return res.status(400).send(err);
      }
    });
  });

  app.put('/api/job', AUTHENTICATE, async (req, res) => {
    upload(req, res, async err => {
      if (err instanceof multer.MulterError) {
        return res.status(500).send('Multer error has occured while trying to upload');
      } else if (err) {
        return res.status(500).send('Unknown error has occurred while trying to upload');
      }

      try {
        const json_data = JSON.parse(req.body.data);
        const form_data = {
          ...json_data,
          new_attachments: req.files.filter(({ fieldname }) => fieldname === 'new_job_attachments'),
          new_warning_attachments: req.files.filter(({ fieldname }) => fieldname === 'new_warning_attachments'),
          steps: json_data.steps.map(step => ({
            ...step,
            new_attachments: req.files.filter(({ fieldname }) => fieldname === `new_step_${step.sequence}_attachments`),
            tasks: step.tasks.map(task => ({
              ...task,
              new_attachments: req.files.filter(({ fieldname }) => fieldname === `new_step_${step.sequence}_task_${task.sequence}_attachments`)
            }))
          }))
        };

        await query.modify_job(form_data);
        await query.modify_warning(form_data.id, form_data.warning_title, form_data.warning_description);
        await query.delete_job_attach(form_data.id);
        await query.delete_warning_attach(form_data.warning_id);
        await query.delete_step(form_data.id);
        await query.delete_job_tool(form_data.id);

        form_data.attach.forEach(async ({ resource_id }) => resource_id ? await query.create_job_attach(form_data.id, resource_id, false) : false);
        form_data.warning_attach.forEach(async ({ resource_id }) => resource_id ? await query.create_warning_attach(form_data.warning_id, resource_id, false) : false);
        form_data.tools.forEach(async ({ tool_id, description }) => await query.create_job_tool(form_data.id, tool_id, description));

        [...form_data.new_attachments, ...form_data.new_warning_attachments].forEach(async ({ fieldname, mimetype, originalname, path }) => {
          const fileType = mimetype.split('/')[0];
          const fileExtension = originalname.split('.')[1];
          const dir = `client/public/resource/${fileType}`;
          const uuid = uuidv4();
          const newFileName = `${uuid}.${fileExtension}`;
          const newPath = `${dir}/${newFileName}`;
          const resource = await query.create_resource(originalname, fileType, '', newFileName);

          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }

          mv(path, newPath, async err => {
            if (err) {
              fs.unlinkSync(path);
              return res.status(500).send(err);
            }
          });

          if (fieldname === 'new_job_attachments') {
            await query.create_job_attach(form_data.id, resource.rows[0].id, false);
          }

          if (fieldname === 'new_warning_attachments') {
            await query.create_warning_attach(form_data.warning_id, resource.rows[0].id, false);
          }
        });

        form_data.steps.forEach(async ({ attach, description, expected_time, new_attachments, sequence: stepSequence, tasks, title }) => {
          const new_step = await query.create_step(form_data.id, title, description, stepSequence, expected_time);

          attach.forEach(async ({ resource_id }) => resource_id ? await query.create_step_attach(new_step.rows[0].id, resource_id, false) : false);

          if (new_attachments.length > 0) {
            new_attachments.forEach(async ({ mimetype, originalname, path }) => {
              const fileType = mimetype.split('/')[0];
              const fileExtension = originalname.split('.')[1];
              const dir = `client/public/resource/${fileType}`;
              const uuid = uuidv4();
              const newFileName = `${uuid}.${fileExtension}`;
              const newPath = `${dir}/${newFileName}`;
              const resource = await query.create_resource(originalname, fileType, '', newFileName);
              await query.create_step_attach(new_step.rows[0].id, resource.rows[0].id, false);

              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }

              mv(path, newPath, async err => {
                if (err) {
                  fs.unlinkSync(path);
                  return res.status(400).send(err);
                }
              });
            });
          }

          tasks.forEach(async ({ actions, attach, description, expected_time, new_attachments, sequence: taskSequence, title, type }) => {
            const new_task = await query.create_task(new_step.rows[0].id, type, title, description, taskSequence, expected_time);
            actions.forEach(async ({ title, description, sequence }) => {
              await query.create_task_action(new_task.rows[0].id, title, description, sequence);
            });

            attach.forEach(async ({ resource_id }) => resource_id ? await query.create_task_attach(new_task.rows[0].id, resource_id, false) : false);

            if (new_attachments.length > 0) {
              new_attachments.forEach(async ({ mimetype, originalname, path }) => {
                const fileType = mimetype.split('/')[0];
                const fileExtension = originalname.split('.')[1];
                const dir = `client/public/resource/${fileType}`;
                const uuid = uuidv4();
                const newFileName = `${uuid}.${fileExtension}`;
                const newPath = `${dir}/${newFileName}`;
                const resource = await query.create_resource(originalname, fileType, '', newFileName);
                await query.create_task_attach(new_task.rows[0].id, resource.rows[0].id, false);

                if (!fs.existsSync(dir)) {
                  fs.mkdirSync(dir, { recursive: true });
                }

                mv(path, newPath, async err => {
                  if (err) {
                    fs.unlinkSync(path);
                    return res.status(400).send(err);
                  }
                });
              });
            }
          });
        });

        return res.status(200).send('Job successfully modified');
      } catch (err) {
        return res.status(400).send(err);
      }
    });
  });

  app.delete('/api/job', AUTHENTICATE, async (req, res) => {
    const { id } = req.body.data;

    try {
      await query.delete_job(id);
      return res.status(200).send('Job successfully deleted');
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};