const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = (app) => {
  app.get('/api/assignable_guides', AUTHENTICATE, async (req, res) => {
    try {
      let data;
      let total_count;
      const { id, is_system_admin } = req.user;
      const { page, limit } = req.query;
      if (is_system_admin) {
        total_count = await query.get_total_assignable_guides_count();
        data = await query.get_assignable_guides_list_for_admin(page, limit);
        return res.status(200).send({
          page,
          limit,
          results: data.rows,
          total_count: total_count.rows[0].total_count,
        });
      } else {
        total_count = await query.get_total_assignable_guides_count_for_user(
          id
        );
        data = await query.get_assignable_guides_list_for_user(id, page, limit);
        return res.status(200).send({
          page,
          limit,
          results: data.rows,
          total_count: total_count.rows[0].total_count,
        });
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/assignable_guide_search', AUTHENTICATE, async (req, res) => {
    try {
      let data;
      let total_count;
      const { id, is_system_admin } = req.user;
      const { search } = req.query;
      const search_query = `%${search.toLowerCase()}%`;
      if (is_system_admin) {
        total_count = await query.get_total_assignable_guides_search_count(
          search_query
        );
        data = await query.search_all_assignable_guides(search_query);
        return res.status(200).send({
          page: 0,
          results: data.rows,
          total_count: total_count.rows[0].total_count,
        });
      } else {
        total_count = await query.get_total_assignable_guides_search_count_for_user(
          id,
          search_query
        );
        data = await query.search_assignable_guides_for_user(id, search_query);
        return res.status(200).send({
          page: 0,
          results: data.rows,
          total_count: total_count.rows[0].total_count,
        });
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/assignable_guide', AUTHENTICATE, async (req, res) => {
    const { id } = req.query;
    try {
      const data = await query.get_assignable_guide_detail(id);
      return res.status(200).send(data.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/assigned_guide_users', AUTHENTICATE, async (req, res) => {
    const { id } = req.query;
    try {
      const data = await query.get_assigned_guide_users(id);
      return res.status(200).send(data.rows);
    } catch (err) {
      return res.status(400).send(err);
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
          .send({ message: 'User associated with that email is not found' });
      }

      const { id, first_name, last_name } = existing_user.rows[0];
      const duplicate_user = await query.find_user_from_guide_assign(
        guide_id,
        id
      );

      if (duplicate_user.rowCount === 1) {
        return res
          .status(200)
          .send({ message: 'Guide is already assigned to that user' });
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
      return res.status(201).send(data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/assign_guide', AUTHENTICATE, async (req, res) => {
    try {
      const { id, is_multiple_report } = req.body;
      const string_to_bool = is_multiple_report === 'true';
      const request = await query.edit_is_multiple_report(id, string_to_bool);
      return res.status(200).send(request.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/assign_guide', AUTHENTICATE, async (req, res) => {
    try {
      await query.remove_guide_from_user(req.body.id);
      return res
        .status(200)
        .send({ message: 'Guide has been removed from the user' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
