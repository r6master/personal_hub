const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/company_module', AUTHENTICATE, async (req, res) => {
    if (!req.query.company_id) {
      return res.status(400).send({ message: 'Company ID is required' });
    }

    try {
      const company_modules = await query.get_company_module(
        req.query.company_id
      );
      return res.status(200).send(company_modules.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/company_module', AUTHENTICATE, async (req, res) => {
    const { company_id, modules } = req.body;

    try {
      await query.delete_company_module(company_id);
      const roles = await query.get_company_roles_by_company_id(company_id);
      const company_admin = roles.rows.find(
        ({ name }) => name === 'Company Admin'
      );
      await query.delete_role_permission(company_admin.id);

      for (const module of modules) {
        const { id } = module;
        await query.create_company_module(company_id, id);
        const features = await query.get_features_by_module_id(id);
        for (const feature of features.rows) {
          await query.create_role_permission(
            company_id,
            feature.id,
            company_admin.id
          );
        }
      }
      return res.status(201).send({
        message: `Company ${company_id}'s modules changed successfully`,
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
