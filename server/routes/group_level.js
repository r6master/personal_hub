const passport = require('passport');
const query = require('../query');
const requireAuth = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/group_level/1', requireAuth, async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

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

  app.get('/api/group_level/2', requireAuth, async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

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

  app.get('/api/group_level/3', requireAuth, async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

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

  app.get('/api/group_level/4', requireAuth, async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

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