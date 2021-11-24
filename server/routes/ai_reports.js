const axios = require('axios');
const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const logger = require('../utils/logger')('ai_reports.js');

module.exports = app => {
  app.get('/api/ai_learn_reports', AUTHENTICATE, async (req, res) => {
    try {
      const data = await query.get_ai_learn_reports(req.query.company_id);
      return res.status(200).send({is_success:true, reports:data.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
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

      // CSV 변환 로직
      const replacer = (_key, value) => (value === null ? '' : value);
      const header = [
        'validation',
        ...data.rows.map(
          ({ step_sequence, task_sequence, title, action_header }) => {
            const parsed_title = title
              .toLowerCase()
              .split(' ')
              .map(word => {
                if (word) {
                  return `${word[0].toUpperCase()}${word.substring(1)}`;
                }
              })
              .join('')
              .substring(0, 10);
            return `${step_sequence}_${task_sequence}_${parsed_title}_${action_header}`;
          }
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
      // CSV 변환 로직 끝
      logger.info(`Report template download requested: ${req.query.guide_id}`);
      return res.status(200).send({is_success:true, csv:csv, message:''});
    } catch (err) {
      logger.error(`Error while downloading template: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.post('/api/learn', AUTHENTICATE, async (req, res) => {
    let time_learn;
    const { guide_id, learn_by, data } = req.body;
    try {
      const request = await axios.post('http://133.186.135.100/ai/learn', {
        id: guide_id,
        ...data,
      });

      if (request.data.success) {
        try {
          const saved_guide_ai_learn = await query.check_guide_ai_learn(
            guide_id
          );
          const learn_by_detail = await query.get_user_by_value('id', learn_by);
          const {
            first_name,
            last_name,
            profile_url,
          } = learn_by_detail.rows[0];

          if (saved_guide_ai_learn.rowCount > 0) {
            // update if guide_id already exists
            const updated_ai_guide = await query.update_guide_ai_learn({
              guide_id,
              learn_by,
              time_learn: new Date().toUTCString(),
            });
            time_learn = updated_ai_guide.rows[0].time_learn;
          } else {
            // create new row to guide_ai_learn table
            const new_guide_ai_learn = await query.create_guide_ai_learn({
              guide_id,
              learn_by,
              time_learn: new Date().toUTCString(),
            });
            time_learn = new_guide_ai_learn.rows[0].time_learn;
          }
          logger.info(`AI learn data sent: ${guide_id}`);
          return res.status(201).send({
            is_success: true,
            data: {
              first_name,
              last_name,
              profile_url,
              time_learn,
              id: guide_id,
            },
            message:''
          });
        } catch (err) {
          logger.error(`Error while sending AI learn data: ${err}`);
          return res.status(200).send({is_success:false, message:err.message});
        }
      } else {
        logger.error('No response from the AI server');
        return res.status(200).send({
          is_success: false,
          message: 'AI Data could not be sent to the server',
        });
      }
    } catch (err) {
      logger.error(`No response from the AI server: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/init', AUTHENTICATE, async (req, res) => {
    const { guide_id } = req.body;
    try {
      const request = await axios.put('http://133.186.135.100/ai/init', {
        id: guide_id,
      });

      try {
        if (request.data.success) {
          await query.delete_guide_ai_learn(guide_id);
          logger.info(`AI data reset requested: ${guide_id}`);
          return res.status(201).send({ is_success: true, id: guide_id, message:'' });
        } else {
          logger.error(`Error while resetting AI data : ${err}`);
          return res
            .status(200)
            .send({ is_success: false, message: 'AI Data could not be reset' });
        }
      } catch (err) {
        logger.error(`Error while resetting AI data : ${err}`);
        return res.status(200).send({is_success:false, message:err.message});
      }
    } catch (err) {
      logger.error(`No response from the AI server: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
