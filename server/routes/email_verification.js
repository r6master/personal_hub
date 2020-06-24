const sgMail = require('@sendgrid/mail');
const keys = require('../../config/keys');
const query = require('../query');

module.exports = app => {
  app.get('/api/request_verification', async (req, res) => {
    const { email, name } = req.query;

    if (!email || !name) return res.status(200).send({ message: 'Email is required to verify' });

    const is_verified = await query.check_if_verified_email(email);

    if (is_verified.rows[0].is_auth_email) return res.status(200).send({ message: 'Email is already verified' });

    try {
      await query.verify_user_email(email);
      return res.status(200).send({ message: `Thank you ${name}. Your email ${email} has been successfully verified. You may delete the verification email that we've sent you` });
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

    const data = {
      ...email_config,
      subject: 'Please verify your email for Intellian',
      html: `
            <p>Hello, ${name}</p>
            <p>We've received a request to verify your email account.</p>
            <p>Click the link below to verify the email address. This link will expire in 1 hour.</p>
            <a href='http://localhost:5000/api/request_verification?email=${email}&name=${name}'>verify</a>
            <p>If you didn't ask for verification, please ignore this email.</p>
            <p>Thank you,</p>
            <p>Your Intellian team</p>
          `
    };

    try {
      await sgMail.setApiKey(keys.sendgrid_api_key);
      await sgMail.send(data);
      return res.status(200).send({ message: 'Verification email successfully sent' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};