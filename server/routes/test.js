// Test route for files
const query = require('../query');

module.exports = app => {
  app.get('/api/test', async (req, res) => {
    const data = await query.get_guide_data();
    res.status(200).send(data.rows);
  });
};