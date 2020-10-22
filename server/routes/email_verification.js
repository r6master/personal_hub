const jwt = require('jsonwebtoken');
// const sendmail = require('sendmail')();
const transporter = require('../utils/email_transporter');
const query = require('../query');

module.exports = app => {
  app.get('/api/request_verification', async (req, res) => {
    const { token } = req.query;
    if (!token) {
      return res.status(200).send({ message: 'Error: No token was given' });
    }
    try {
      jwt.verify(token, 'supersecretkey', async (err, decoded) => {
        if (err) {
          return res.status(200).send(`
            <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
              <div>
                <img src='/intellian-logo.png' alt='logo' />
              </div>
              <div>
                <p>The link has expired.</p>
              </div>
            </div>
          `);
        }

        const { email, first_name } = decoded;
        const is_verified = await query.check_if_verified_email(email);

        if (is_verified.rows[0].is_email_auth) {
          return res.status(200).send(`
            <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
              <div>
                <img src='/intellian-logo.png' alt='logo' />
              </div>
              <div>
                <p>Your email has already been verified.</p>
              </div>
            </div>
          `);
        }

        await query.verify_user_email(email);
        return res.status(200).send(`
          <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
            <div>
              <img src='/intellian-logo.png' alt='logo' />
            </div>
            <div>
              <p>Thank you ${first_name}!</p>
              <p>Your email ${email} has been successfully verified.</p>
              <a href='http://localhost:3000' style='text-decoration: none;'>
                <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none; color: white'>Go to login</button>
              </a>
            </div>
          </div>
        `);
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/request_verification', async (req, res) => {
    const { email, first_name } = req.body;

    jwt.sign(
      { email, first_name },
      'supersecretkey',
      { expiresIn: '1h' },
      async (err, token) => {
        if (err) return res.status(400).send(err);
        try {
          const mail_options = {
            from: 'noreply@zinnotech.com',
            to: email,
            subject: 'Please verify your email for Intellian',
            html: `
            <p>Hello, ${first_name}</p>
            <p>We've received a request to verify your email account.</p>
            <p>Click the link below to verify the email address. This link will expire in 1 hour.</p>
            <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none'>
              <a href='http://localhost:5000/api/request_verification?token=${token}' style='text-decoration: none; color: white'>VERIFY</a>
            </button>
            <p>If you didn't ask for verification, you can discard this email.</p>
            <p>Thank you,</p>
            <p>Your Intellian team</p>
          `,
          };
          await transporter.sendMail(mail_options);
          return res
            .status(200)
            .send({ message: 'Verification email successfully sent' });
        } catch (err) {
          return res.status(400).send(err);
        }
      }
    );
  });
};
