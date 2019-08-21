const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/download', passport.authenticate('jwt', { session: false }), async (req, res) => {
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

      // TO-DO:
      // Get path from filtered_data & res.download(path);

      return res.status(200).send(filtered_data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
  // ./files/be3cda23-f2cc-4c33-9e40-10a6ffac5977/homer/homer.zip
}