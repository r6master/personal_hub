const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const logger = require('../utils/logger')('assign_guide.js');

module.exports = app => {
  app.get('/api/assignable_guides', AUTHENTICATE, async (req, res) => {
    try {
      const { company_id } = req.query;
      const data = await query.get_assignable_guides_list(company_id);
      return res.status(200).send({is_success:true, guides:data.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.get('/api/assignable_guide', AUTHENTICATE, async (req, res) => {
    const { id } = req.query;
    try {
      const data = await query.get_assignable_guide_detail(id);
      return res.status(200).send({is_success:true, guide:data.rows[0], message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.get('/api/assigned_guide_users', AUTHENTICATE, async (req, res) => {
    const { id } = req.query;
    try {
      const data = await query.get_assigned_guide_users(id);
      return res.status(200).send({is_success:true, users:data.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.post('/api/assign_guide', AUTHENTICATE, async (req, res) => {
    try {
      const { guide_id, email, is_multiple_report, creator_id } = req.body;
      const string_to_bool = is_multiple_report === 'true';
      const existing_user = await query.get_user_by_value('email', email);

      if (existing_user.rowCount === 0) {
        return res
          .status(200)
          .send({is_success:false, message: 'User associated with that email is not found' });
      }

      const { id, first_name, last_name } = existing_user.rows[0];
      const duplicate_user = await query.find_user_from_guide_assign(
        guide_id,
        id
      );

      if (duplicate_user.rowCount === 1) {
        return res
          .status(200)
          .send({is_success:false, message: 'Guide is already assigned to that user' });
      }

      const request = await query.assign_user_to_guide(
        guide_id,
        creator_id,
        id,
        string_to_bool
      );
      const data = {
        guide_id,
        creator_id,
        first_name,
        last_name,
        id: request.rows[0].id,
        is_multiple_report: string_to_bool,
        receiver_id: id,
      };

      logger.info(`Guide assiged to user: ${id}`);
      return res.status(201).send({is_success:true, guide:data, message:''});
    } catch (err) {
      logger.error(`Error while assigning guide to user ${id}: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/assign_guide', AUTHENTICATE, async (req, res) => {
    try {
      const { id, is_multiple_report } = req.body;
      const string_to_bool = is_multiple_report === 'true';
      const request = await query.edit_is_multiple_report(id, string_to_bool);
      logger.info(`Assigned guide modified: ${id}`);
      return res.status(200).send({is_success:true, guide:request.rows[0], message:''});
    } catch (err) {
      logger.error(`Error while modifying assigned guide ${id}: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.delete('/api/assign_guide', AUTHENTICATE, async (req, res) => {
    try {
      await query.remove_guide_from_user(req.body.id);
      logger.info(`Assigned guide removed: ${req.body.id}`);
      return res
        .status(200)
        .send({is_success:true, message: 'Guide has been removed from the user' });
    } catch (err) {
      logger.error(`Error while removing assigned guide: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
