const jwt = require('jsonwebtoken');
const transporter = require('../utils/email_transporter');
const logger = require('../utils/logger')('reset_password.js');
const query = require('../query');
const config = require('../../config/keys');

module.exports = app => {
  app.get('/api/reset_password', async (req, res) => {
    const { token } = req.query;
    if (!token)
      return res.status(200).send({is_success:false, message: 'Error: No token was given' });
    try {
      jwt.verify(token, 'supersecretkey', (err, decoded) => {
        if (err) {
          logger.error('Reset password link expired');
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
        return res.status(200).send(`
          <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
            <div>
              <img src='/icon/logo_zinnotech.png' alt='logo' />
            </div>
            <p>Enter your new password</p>
            <div>
              <form action="/api/update_password" method="POST" id="submitForm">
                <div style='margin-bottom: 1em;'>
                  <input required name="password" type="password" minlength="8" placeholder="New password" id="password" oninput="hideWarningContainer()" style='padding: 0.5em;'>
                </div>
                <div style='margin-bottom: 1em;'>
                  <input required name="repeat" type="password" minlength="8" placeholder="Repeat new password" id="repeatPassword" oninput="hideWarningContainer()" style='padding: 0.5em;'>
                </div>
                <div>
                  <output name="result"></output>
                </div>
                <div>
                  <input name="id" type="hidden" value=${decoded.id}>
                </div>
                <div>
                  <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none; color: white' id="submitBtn">UPDATE</button>
                </div>
                <div id="warningContainer" style='display: none'>
                  <p style='color: red'>Please match the passwords</p>
                </div>
              </form>
            </div>
            <script>
              const warningContainer = document.getElementById('warningContainer');

              function hideWarningContainer() {
                warningContainer.style.display = 'none';
              }

              document.getElementById('submitForm').addEventListener('submit', e => {
                const password = document.getElementById('password');
                const repeat_password = document.getElementById('repeatPassword');
                if (password.value !== repeat_password.value) {
                  warningContainer.style.display = 'block'
                  e.preventDefault();
                  return false;
                };
              })
            </script>
          </div>
        `);
      });
    } catch (err) {
      logger.error(`Error while resetting password: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.post('/api/reset_password', async (req, res) => {
    const { email, first_name } = req.body;
    const valid_email = await query.get_user_by_value('email', email);

    if (valid_email.rowCount === 0)
      return res.status(200).send({is_success:false, message: 'Error: Email not found' });
    if (
      valid_email.rows[0].first_name.toLowerCase() !== first_name.toLowerCase()
    )
      return res
        .status(200)
        .send({is_success:false, message: 'Error: First name does not match' });

    const { id } = valid_email.rows[0];

    jwt.sign(
      { email, first_name, id },
      'supersecretkey',
      { expiresIn: '1h' },
      async (err, token) => {
        if (err) return res.status(400).send(err);
        try {
          const mail_options = {
            from: 'noreply@zinnotech.com',
            to: email,
            subject: 'Reset your password for zinnoHUB',
            html: `
            <p>We've received a request to reset your password.</p>
            <p>Click the link below to setup a new password. This link will expire in 1 hour.</p>
            <a href='${config.server_address}/api/reset_password?token=${token}' style='text-decoration: none;'>
              <button style='padding: 1em; background-color: #ff4f00; border-radius: 0.5em; border: none; color: white'>RESET</button>
            </a>
            <p>If you didn't ask to reset your password, you can discard this email.</p>
            <p>Thank you,</p>
            <p>Your zinnoHUB team.</p>
          `,
          };
          logger.info(`Reset password email sent: ${email}`);
          await transporter.sendMail(mail_options);
          return res
            .status(200)
            .send({is_success:true, message: 'Password reset email successfully sent' });
        } catch (err) {
          logger.error(`Error while sending reset password email: ${err}`);
          return res.status(200).send({is_success:false, message:err.message});
        }
      }
    );
  });
};
