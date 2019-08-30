const query = require('../query');

module.exports = app => {
  app.get('/api/company', async (req, res) => {
    try {
      const company = await query.get_company_list();
      return res.status(200).send(company.rows);
    } catch (err) {
      return res.status(400).send(err);
    }

  });
  app.get('/api/company/:id', async (req, res) => {
    const { id } = req.params;
    try {
      const company = await query.get_company_by_id('id', id);
      return res.status(200).send(company.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};