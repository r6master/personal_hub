const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/job', AUTHENTICATE, async (req, res) => {
    try {
      const job_list = await query.get_job_list();
      return res.status(200).send(job_list.rows);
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
};