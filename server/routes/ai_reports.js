const axios = require('axios');
const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/ai_learn_reports', AUTHENTICATE, async (req, res) => {
    try {
      const data = await query.get_ai_learn_reports(req.query.company_id);
      return res.status(200).send(data.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/download_ai_template', AUTHENTICATE, async (req, res) => {
    try {
      const data = await query.download_ai_template(req.query.guide_id);

      if (data.rowCount === 0) {
        return res.status(200).send({
          message: 'This AI template is empty and cannot be downloaded',
        });
      }

      const replacer = (_key, value) => (value === null ? '' : value);
      const header = [
        'validation',
        ...data.rows.map(
          ({ step_sequence, task_sequence, action_sequence }) =>
            `s${step_sequence}t${task_sequence}a${action_sequence}`
        ),
      ];
      let csv = Array(10)
        .fill('')
        .map(row =>
          header
            .map(fieldName => JSON.stringify(row[fieldName], replacer))
            .join(',')
        );
      csv.unshift(header.join(','));
      csv = csv.join('\r\n');
      return res.status(200).send(csv);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/learn', AUTHENTICATE, async (req, res) => {
    const { guide_id, data } = req.body;
    const request = await axios.post('http://133.186.135.100/ai/learn', {
      id: guide_id,
      ...data,
    });
    console.log(request.data);
    return res.status(201).send(request.data);
  });

  app.post('/api/init', AUTHENTICATE, (req, res) => {
    const { guide_id } = req.body;
    return res.status(201).send({ guide_id });
  });
};
