const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/company_usage', AUTHENTICATE, async (req, res) => {
    try {
      const company_id = req.query.company_id;
      //1. storage

      //2. streaming

      //3. guide

      //4. user

      //5. space statistics

      //6. user statistics
      
      return res.status(200).send({is_success:true, usage:request.rows[0], message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
