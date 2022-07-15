const passport = require('passport');
const query = require('../query');
const { AUTHENTICATE } = require('../services/authentication');

module.exports = app => {
  app.get('/api/modules', AUTHENTICATE, async (_req, res) => {
    try {
      const modules = await query.get_modules();
      return res.status(200).send({is_success:true, modules: modules.rows});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};