const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/level', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.query.id === undefined) {
      return res.status(400).send('ID query is required');
    }

    if (req.query.level === undefined) {
      return res.status(400).send('Level is required');
    }

    try {
      const level = await query[`get_group_level_${req.query.level}`](req.query.id);
      return res.status(200).send(level.rows);
    } catch (err) {
      console.error(err);
      res.status(400).send(err);
    }
  });
}