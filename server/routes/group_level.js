const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/group_level/1', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.query.company_id === undefined) {
      return res.status(400).send('You must specify the company id');
    }

    try {
      const data = await query.get_group_level_1(req.query.company_id);
      return res.status(200).send(data.rows);
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });

  app.get('/api/group_level/2', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.query.group_level_1_id === undefined) {
      return res.status(400).send('You must specify group level 1 id');
    }

    try {
      const data = await query.get_group_level_2(req.query.group_level_1_id);
      return res.status(200).send(data.rows);
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });

  app.get('/api/group_level/3', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.query.group_level_2_id === undefined) {
      return res.status(400).send('You must specify group level 2 id');
    }

    try {
      const data = await query.get_group_level_3(req.query.group_level_2_id);
      return res.status(200).send(data.rows);
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });

  app.get('/api/group_level/4', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.query.group_level_3_id === undefined) {
      return res.status(400).send('You must specify group level 3 id');
    }

    try {
      const data = await query.get_group_level_4(req.query.group_level_3_id);
      return res.status(200).send(data.rows);
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });
};