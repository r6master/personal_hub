const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/company', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.query.id === undefined) {
      try {
        const company = await query.get_company_list();
        return res.status(200).send(company.rows);
      } catch (err) {
        return res.status(400).send(err);
      }
    } else {
      try {
        const company = await query.get_company_by_id(req.query.id);
        return res.status(200).send(company.rows);
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  });
};