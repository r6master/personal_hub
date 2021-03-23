const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/guide_group_info', AUTHENTICATE, async (req, res) => {
    try {
      const guide_group = await query.get_guide_group_by_guide_id(
        req.query.guide_id
      );
      return res.status(200).send(guide_group.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/guide_group_info', AUTHENTICATE, async (req, res) => {
    const { guide_id, groups } = req.body;

    try {
      await query.delete_guide_group(guide_id);
      groups.forEach(
        async ({ group_id }) =>
          await query.create_guide_group(guide_id, group_id)
      );
      return res
        .status(201)
        .send({ message: 'Guide group has changed succesfully' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/guide_group_info', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_guide_group(req.body.guide_id);
      return res
        .status(200)
        .send({ message: 'Guide group has been deleted successfully' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
