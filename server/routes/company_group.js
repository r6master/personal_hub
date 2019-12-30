const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/company_group', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.query.id === undefined) {
      return res.status(400).send('You must specify company id');
    }

    try {
      const companyGroup = await query.get_company_group(req.query.id);
      return res.status(200).send(companyGroup.rows);
    } catch (err) {
      console.error(err);
      res.status(400).send(err);
    }
  });

  app.post('/api/company_group', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { company, group } = req.body;

    if (group > 4) {
      return res.status(400).send('Maximum number of supported group level is 4');
    }

    try {
      const companyList = await query.get_company_list();
      const selectedCompany = companyList.rows.find(({ name }) => name === company);

      await query.delete_company_group(selectedCompany.id);

      Array.from(Array(group)).forEach(async (_x, index) => {
        await query.save_company_group(selectedCompany.id, index + 1, req.body[`level${index + 1}`]);
      });

      res.status(201).send({ msg: 'Company group added successfully', data: req.body });
    } catch (err) {
      console.log(err);
      res.status(400).send(err);
    }
  });
}