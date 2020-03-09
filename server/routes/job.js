const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/job', AUTHENTICATE, async (req, res) => {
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
      }))
      return res.status(200).send(data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/job', AUTHENTICATE, async (req, res) => {
    try {
      const new_job = await query.create_job(req.body);

      req.body.steps.forEach(async ({ name, description, sequence, tasks }) => {
        const new_step = await query.create_step(new_job.rows[0].id, name, description, sequence);
        tasks.forEach(async ({ name, description, sequence }) => await query.create_task(new_step.rows[0].id, name, description, sequence));
      });

      return res.status(201).send('Job successfully created');
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/job', AUTHENTICATE, async (req, res) => {
    console.log(req.body);
    try {
      return res.status(200).send('Job successfully modified');
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/job', AUTHENTICATE, async (req, res) => {
    const { id, steps } = req.body.data;
    const tasks_promise = steps.map(({ tasks }) => tasks).reduce((acc, curr) => curr.concat(acc), []).map(task => ({ ...task, fn: query.delete_task }));
    const steps_promise = steps.map(step => ({ ...step, fn: query.delete_step }));

    try {
      await Promise.all(tasks_promise.map(({ id, fn }) => fn(id)));
      await Promise.all(steps_promise.map(({ id, fn }) => fn(id)));
      await query.delete_job(id);
      return res.status(200).send('Job successfully deleted');
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};