const passport = require('passport');
const query = require('../query');
const create_file = require('../utils/create_file');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/reports', AUTHENTICATE, async (req, res) => {
    try {
      const reports_list = await query.get_reports_list(
        req.query.guide_id,
        req.user.id
      );
      return res.status(200).send(reports_list.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/report_by_user', AUTHENTICATE, async (req, res) => {
    try {
      const reports_list = await query.get_reports_list_by_user(req.user.id);
      return res.status(200).send(reports_list.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/report', AUTHENTICATE, async (req, res) => {
    try {
      const data = await query.get_report_detail(req.query.id);
      return res.status(200).send(data.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/report_result', AUTHENTICATE, async (req, res) => {
    try {
      const report_result = await query.get_report_result(req.query.report_id);
      return res.status(200).send(report_result.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/report_time_finish', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_report_time_finished(
        req.user.id,
        req.query.id
      );
      return res.status(200).send(request.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/report', AUTHENTICATE, async (req, res) => {
    const { guide_id, creator_id, time_start, time_finish, results } = req.body;
    try {
      const new_report = await query.create_report(
        guide_id,
        creator_id,
        time_start,
        time_finish
      );
      results.forEach(
        async ({
          step_id,
          task_id,
          action_id,
          time_input,
          result,
          image_data,
        }) => {
          let report_result;
          if (image_data) {
            const new_file = create_file(image_data, true); // <--- 2nd parameter is to determine whether the file was created from report result
            const { file_name, folder, uuid } = new_file;
            const url = `${folder}/${uuid}/${file_name}`;
            report_result = url;
          } else {
            report_result = result;
          }

          await query.create_report_result(
            new_report.rows[0].id,
            step_id,
            task_id,
            action_id,
            time_input,
            report_result
          );
        }
      );
      return res
        .status(201)
        .send({ message: 'Report result has been successfully created' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
