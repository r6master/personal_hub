const logger = require('../utils/logger')('email_verification.js');
const query = require('../query');
const { AUTHENTICATE } = require('../services/authentication');
const apiFilter = require("../utils/api_filter");

module.exports = (app) => {
  app.put('/api/test_email_auth', AUTHENTICATE, async (req, res) => {
    const { is_system_admin } = req.user;

    const { email } = req.body;

    try {
      if (is_system_admin) {
        await query.verify_user_email(email);
        return res.status(200).send({
          is_success: true,
        });
      } else {
        return res.status(200).send({
          is_success: false,
          message: 'You do not have permission',
        });
      }
    } catch (err) {
      logger.error(`Error while verifiying email: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });

  app.post('/api/test_ping', AUTHENTICATE, async (req, res) => {
    let { id, data, timestamp } = req.body;

    try {
      if (apiFilter.IsJsonString(data)) {
        data = JSON.parse(data);
      }

      return res.status(200).send({
        is_success: true,
        result: { id: id, timestamp: timestamp, data: data },
      });
    } catch (err) {
      logger.error(`Error while verifiying email: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });
};
