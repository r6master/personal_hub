const passport = require('passport');
const query = require('../query');
const createFile = require('../utils/createFile');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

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
      const job = await query.get_job_by_id(req.query.id);
      const step_list = await query.get_step_list();
      const task_list = await query.get_task_list();
      const data = {
        ...job.rows[0],
        steps: step_list.rows.filter(({ job_id }) => job_id === job.rows[0].id).sort((a, b) => a.sequence - b.sequence).map(step => ({
          ...step,
          tasks: task_list.rows.filter(({ step_id }) => step_id === step.id).sort((a, b) => a.sequence - b.sequence)
        }))
      };
      return res.status(200).send(data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/job', AUTHENTICATE, async (req, res) => {
    try {
      const new_job = await query.create_job(req.body);

      req.body.attach.forEach(async ({ name, type, url }) => {
        const path_to_file = createFile(type, url, 'resource');
        const resource = await query.create_resource(name, type, '', path_to_file);
        await query.create_job_attach(new_job.rows[0].id, resource.rows[0].id, false);
      });

      req.body.steps.forEach(async ({ title, description, sequence, tasks, expected_time, attach }) => {
        const new_step = await query.create_step(new_job.rows[0].id, title, description, sequence, expected_time);
        attach.forEach(async ({ name, type, url }) => {
          const path_to_file = createFile(type, url, 'resource');
          const resource = await query.create_resource(name, type, '', path_to_file);
          await query.create_step_attach(new_step.rows[0].id, resource.rows[0].id, false);
        });
        tasks.forEach(async ({ type, title, description, sequence, expected_time, attach }) => {
          const new_task = await query.create_task(new_step.rows[0].id, type, title, description, sequence, expected_time);
          attach.forEach(async ({ name, type, url }) => {
            const path_to_file = createFile(type, url, 'resource');
            const resource = await query.create_resource(name, type, '', path_to_file);
            await query.create_task_attach(new_task.rows[0].id, resource.rows[0].id, false);
          });
        });
      });

      return res.status(201).send('Job successfully created');
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/job', AUTHENTICATE, async (req, res) => {
    try {
      await query.modify_job(req.body);
      await query.delete_step(req.body.id);

      req.body.steps.forEach(async ({ title, description, sequence, tasks }) => {
        const new_step = await query.create_step(req.body.id, title, description, sequence);
        tasks.forEach(async ({ title, description, sequence }) => {
          await query.create_task(new_step.rows[0].id, title, description, sequence);
        });
      });

      return res.status(200).send('Job successfully modified');
    } catch (err) {
      return res.status(400).send(err);
    }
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