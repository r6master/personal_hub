const sgMail = require('@sendgrid/mail');
const jwt = require('jsonwebtoken');
const keys = require('../../config/keys');
const query = require('../query');

module.exports = app => {
  app.get('/api/request_verification', async (req, res) => {
    const { token } = req.query;
    if (!token) return res.status(200).send({ message: 'Error: No token was given' });
    try {
      jwt.verify(token, 'supersecretkey', async (err, decoded) => {
        if (err) {
          return res.status(200).send(`
            <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column'>
              <div>
                <img src='/intellian-logo.png' alt='logo' />
              </div>
              <div>
                <p>The link has expired</p>
              </div>
            </div>
          `)
        }

        const { email, name } = decoded;
        const is_verified = await query.check_if_verified_email(email);

        if (is_verified.rows[0].is_auth_email) return res.status(200).send(`
        <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column'>
          <div>
            <img src='/intellian-logo.png' alt='logo' />
          </div>
          <div>
            <p>Your email has already been verified</p>
          </div>
        </div>
      `);

        await query.verify_user_email(email);
        return res.status(200).send(`
          <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
            <div>
              <img src='/intellian-logo.png' alt='logo' />
            </div>
            <div>
              <p>Thank you ${ name}</p>
              <p>Your email ${email} has been successfully verified</p>
              <p>You may now delete the verification email that we've sent you</p>
            </div>
          </div>
        `);
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/request_verification', async (req, res) => {
    const { email, name } = req.body;
    const email_config = {
      from: 'noreply@zinnotech.com',
      to: email,
      hideWarnings: true
    };

    jwt.sign({ email, name }, 'supersecretkey', { expiresIn: '1h' }, async (err, token) => {
      if (err) return res.status(400).send(err);
      try {
        const data = {
          ...email_config,
          subject: 'Please verify your email for Intellian',
          html: `
            <p>Hello, ${name}</p>
            <p>We've received a request to verify your email account.</p>
            <p>Click the link below to verify the email address. This link will expire in 1 hour.</p>
            <button>
              <a href='http://localhost:5000/api/request_verification?token=${token}'>verify</a>
            </button>
            <p>If you didn't ask for verification, please ignore this email.</p>
            <p>Thank you,</p>
            <p>Your Intellian team</p>
          `
        };
        await sgMail.setApiKey(keys.sendgrid_api_key);
        await sgMail.send(data);
        return res.status(200).send({ message: 'Verification email successfully sent' });
      } catch (err) {
        return res.status(400).send(err);
      }
    });
  });
};