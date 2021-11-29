const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/my', AUTHENTICATE, async (req, res) => {
    try {
      let data;
      let request;

      if (req.query.type === 'ALL') {
        request = await query.get_my_guides_list(req.user.id);
      }
      if (req.query.type === 'FAVORITE') {
        request = await query.get_favorite_guides_list(req.user.id);
      }
      if (req.query.type === 'ASSIGN') {
        request = await query.get_assigned_guides_list(req.user.id);
      }

      data = request.rows;

      return res.status(200).send({is_success:true, guides:{ results: data, total_count: data.length }, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.post('/api/my', AUTHENTICATE, async (req, res) => {
    try {
      const { guide_id, user_id } = req.body;
      if (req.query.isAdd === 'true') {
        await query.create_favorite_guide(guide_id, user_id);
        return res
          .status(201)
          .send({ message: 'Guide has been added to favorite' });
      }

      if (req.query.isAdd === 'false') {
        await query.delete_favorite_guide(guide_id, user_id);
        return res
          .status(200)
          .send({is_success:true, message: 'Guide has been deleted from favorite' });
      }
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
