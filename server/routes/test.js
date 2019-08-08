// Test route for files
const query = require('../query');

module.exports = app => {
  app.get('/api/test', async (req, res) => {
    const data = await query.get_scenario_data();
    res.status(200).send(data.rows);
  });

  app.get('/api/scenario', async (req, res) => {
    const data = await query.get_scenario_per_company();
    res.status(200).send(data.rows);
  });
};