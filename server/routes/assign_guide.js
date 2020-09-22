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
};
