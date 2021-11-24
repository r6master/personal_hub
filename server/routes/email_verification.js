const jwt = require('jsonwebtoken');
const transporter = require('../utils/email_transporter');
const logger = require('../utils/logger')('email_verification.js');
const query = require('../query');
const config = require('../../config/keys');

module.exports = app => {
  app.get('/api/request_verification', async (req, res) => {
    const { token } = req.query;
    if (!token) {
      return res.status(200).send({ is_success:false, message: 'Error: No token was given' });
    }
    try {
      jwt.verify(token, 'supersecretkey', async (err, decoded) => {
        if (err) {
          logger.info('Email verification link expired');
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
          logger.info('Email already verified');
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
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.post('/api/request_verification', async (req, res) => {
    let role_id;
    const { email } = req.body;
    const domain = email.split('@')[1];
    const company_data = await query.get_company_id_by_domain(domain);
    const user_data = await query.get_user_by_value('email', email);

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
      'supersecretkey',
      { expiresIn: '1h' },
      async (err, token) => {
        if (err) return res.status(200).send({is_success:false, message:err});
        try {
          const mail_options = {
            from: 'noreply@zinnotech.com',
            to: email,
            subject: 'Please verify your email for zinnoHUB',
            html: `
            <p>We've received a request to verify your email account.</p>
            <p>Click the link below to verify the email address. This link will expire in 1 hour.</p>
            <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none'>
              <a href='${config.server_address}/api/request_verification?token=${token}' style='text-decoration: none; color: white'>VERIFY</a>
            </button>
            <p>If you didn't ask for verification, you can discard this email.</p>
            <p>Thank you,</p>
            <p>Your zinnoHUB team</p>
          `,
          };
          await transporter.sendMail(mail_options);
          logger.info(`Verification email sent: ${email}`);
          return res
            .status(200)
            .send({ is_success:true, message: 'Verification email successfully sent' });
        } catch (err) {
          logger.error(`Error while sending verification email: ${err}`);
          return res.status(200).send({is_success:false, message:err.message});
        }
      }
    );
  });
};
