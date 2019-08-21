const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/download/scenario', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { id } = req.query;

    if (id === undefined) {
      return res.status(400).send('You must specify the id of the file you want to download');
    }

    try {
      const data = await query.get_scenario_list();
      const filtered_data = data.rows.find(scenario => id === scenario.id);

      if (!filtered_data) {
        return res.status(400).send('File not found from db');
      }

      return res.status(200).download(filtered_data.path);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/download/resource', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { id } = req.query;

    if (id === undefined) {
      return res.status(400).send('You must specify the id of the file you want to download');
    }

    try {
      const data = await query.get_scenario_data();
      const filtered_data = data.rows.find(({ resource_id }) => id === resource_id);

      if (!filtered_data) {
        return res.status(400).send('File not found from db');
      }

      return res.status(200).download(filtered_data.resource_path);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
}