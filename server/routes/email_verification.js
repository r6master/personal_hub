const jwt = require('jsonwebtoken');
const notification = require("../utils/notification");
const serviceAccount = require('../../zinnoemv-441fd23641f6.json');
const logger = require('../utils/logger')('email_verification.js');
const query = require('../query');
const config = require('../../config/keys');
const emailComposer = require('../utils/email_composer');
module.exports = app => {
  app.get('/api/request_verification', async (req, res) => {
    const { token } = req.query;
    if (!token) {
      return res
        .status(200)
        .send({ is_success: false, message: "Error: No token was given" });
    }
    try {
      jwt.verify(token, serviceAccount.private_key, async (err, decoded) => {
        if (err) {
          logger.info("Email verification link expired");
          return res.status(200).send(`
            <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
              <div>
                <img src='/icon/logo_zinnotech.png' alt='logo' />
              </div>
              <div>
                <p>The link has expired.</p>
              </div>
            </div>
          `);
        }

        const { email, role_id, user_id } = decoded;
        const is_verified = await query.check_if_verified_email(email);

        if (is_verified.rows[0].is_email_auth) {
          logger.info("Email already verified");
          return res.status(200).send(`
            <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
              <div>
                <img src='/icon/logo_zinnotech.png' alt='logo' />
              </div>
              <div>
                <p>Your email has already been verified.</p>
              </div>
            </div>
          `);
        }

        await query.verify_user_email(email);
        await query.create_user_role(user_id, role_id);
        logger.info(`Email verified: ${email}`);
        return res.status(200).send(`
          <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
            <div>
              <img src='/icon/logo_zinnotech.png' alt='logo' />
            </div>
            <div>
              <p>Your email ${email} has been successfully verified.</p>
              <a href='${config.server_address}' style='text-decoration: none;'>
                <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none; color: white'>Go to login</button>
              </a>
            </div>
          </div>
        `);
      });
    } catch (err) {
      logger.error(`Error while verifiying email: ${err}`);
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });

  app.post("/api/request_verification", async (req, res) => {
    let role_id;
    const { email } = req.body;
    const domain = email.split("@")[1];
    const company_data = await query.get_company_id_by_domain(domain);
    const user_data = await query.get_user_by_value("email", email);

    if (company_data.rowCount === 0) {
      role_id = null;
    } else {
      const default_role = await query.get_company_default_role(
        company_data.rows[0].company_id
      );
      role_id = default_role.rows[0].id;
    }

    jwt.sign(
      {
        email,
        role_id,
        user_id: user_data.rows[0].id,
      },
      serviceAccount.private_key,
      { expiresIn: '1h' },
      async (err, token) => {
        if (err)
          return res.status(200).send({ is_success: false, message: err });
        try {
          await notification.sendEmailVerification(email, token);
          
          logger.info(`Verification email sent: ${email}`);
          return res
            .status(200)
            .send({
              is_success: true,
              message: "Verification email successfully sent",
            });
        } catch (err) {
          logger.error(`Error while sending verification email: ${err}`);
          return res
            .status(200)
            .send({ is_success: false, message: err.message });
        }
      }
    );
  });
};
