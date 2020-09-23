const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = (app) => {
  app.get('/api/jobs', AUTHENTICATE, async (req, res) => {
    try {
      const { page, limit } = req.query;
      const total_count = await query.get_my_job_list_count(req.user.id);
      const request = await query.get_my_job_list(req.user.id, page, limit);
      return res.status(200).send({
        page,
        limit,
        results: request.rows,
        total_count: total_count.rows[0].total_count,
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/job', AUTHENTICATE, async (req, res) => {
    try {
      const { id } = req.query;
      const request = await query.get_my_job_detail(req.user.id, id);
      return res.status(200).send(request.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/job_search', AUTHENTICATE, async (req, res) => {
    try {
      const search_query = `%${req.query.search.toLowerCase()}%`;
      const total_count = await query.get_my_job_search_count(
        req.user.id,
        search_query
      );
      const request = await query.search_my_job(req.user.id, search_query);
      return res.status(200).send({
        page: 0,
        results: request.rows,
        total_count: total_count.rows[0].total_count,
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
