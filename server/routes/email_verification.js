const sgMail = require('@sendgrid/mail');
const keys = require('../../config/keys');

module.exports = app => {
  app.get('/api/request_verification', async (req, res) => {
    const { email, name } = req.query;
    const email_config = {
      from: 'noreply@zinnotech.com',
      to: email,
      hideWarnings: true
    };

    const data = {
      ...email_config,
      subject: 'Please verify your email for Inetllian',
      html: `
            <p>Hello, ${name}</p>
            <p>We've received a request to verify your email account.</p>
            <p>Click the button below to verify the email address. This link will expire in 1 hour.</p>
            <a href='https://www.google.com'>verify</a>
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