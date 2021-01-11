const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/jobs', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_my_job_list(req.user.id);
      return res.status(200).send(request.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/job', AUTHENTICATE, async (req, res) => {
    try {
      const { id } = req.query;
      const request = await query.get_my_job_detail(req.user.id, id);
      return res.status(200).send(request.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
