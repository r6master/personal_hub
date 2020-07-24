const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/resource_group_info', AUTHENTICATE, async (req, res) => {
    try {
      const resource_group = await query.get_resource_group_by_resource_id(req.query.resource_id);
      return res.status(200).send(resource_group.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/resource_group_info', AUTHENTICATE, async (req, res) => {
    const { resource_id, groups } = req.body;
    try {
      await query.delete_resource_group(resource_id);
      groups.forEach(async ({ group_id }) => await query.create_resource_group(resource_id, group_id));
      return res.status(201).send({ message: 'Resource group has changed succesfully' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/resource_group_info', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_resource_group(req.body.id);
      return res.status(200).send({ message: 'Resource group has been deleted successfully' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};