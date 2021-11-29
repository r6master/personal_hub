const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/steps', AUTHENTICATE, async (req, res) => {
    try {
      const steps = await query.get_steps_by_guide_id(req.query.guide_id);
      return res.status(200).send({is_success:ture, steps:steps.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:''});
    }
  });
};