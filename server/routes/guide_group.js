const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/guide_group_info', AUTHENTICATE, async (req, res) => {
    try {
      const guide_group = await query.get_guide_group_by_guide_id(
        req.query.guide_id
      );
      return res.status(200).send({is_success:true, groups:guide_group.rows});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.post('/api/guide_group_info', AUTHENTICATE, async (req, res) => {
    const { guide_id, groups } = req.body;

    try {
      await query.delete_guide_group(guide_id);
      groups.forEach(
        async (element) =>
          await query.create_guide_group(guide_id, element)
      );
      return res
        .status(201)
        .send({is_success:true, message: 'Guide group has changed succesfully' });
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.delete('/api/guide_group_info', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_guide_group(req.body.guide_id);
      return res
        .status(200)
        .send({is_success:true, message: 'Guide group has been deleted successfully' });
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
