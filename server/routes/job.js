const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/jobs', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_my_job_list(req.user.id);
      return res.status(200).send({is_success:true, jobs:request.rows,message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.get('/api/job', AUTHENTICATE, async (req, res) => {
    try {
      const { id } = req.query;
      const request = await query.get_my_job_detail(req.user.id, id);
      return res.status(200).send({is_success:true, job:request.rows[0], message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
