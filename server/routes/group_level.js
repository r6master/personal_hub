const passport = require('passport');
const query = require('../query');
const requireAuth = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/group_level', requireAuth, async (req, res) => {
    let data;
    const { level } = req.query;
    const parentId = req.query[`g${level - 1}_id`];

    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    if (parentId === undefined) {
      return res.status(400).send('You must speicify the parent id');
    }

    try {
      if (level === 1) {
        data = await query.get_group_level_1(parentId);
      } else {
        data = await query[`get_group_level_${level}`](parentId);
      }

      return res.status(200).send(data.rows);
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });

  app.post('/api/group_level', requireAuth, async (req, res) => {
    const { id, name, description, level } = req.body;

    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const data = await query.save_group_level(id, name, description, level);
      return res.status(201).send(data.rows);
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });

  app.put('/api/group_level', requireAuth, async (req, res) => {
    const { name, id } = req.body;

    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const data = await query.update_group_level(name, id, req.query.level);
      return res.status(201).send(data.rows);
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });

  app.delete('/api/group_level', requireAuth, async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const data = await query.delete_group_level(req.body.id, req.query.level);
      return res.status(201).send(data.rows[0]);
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });
};