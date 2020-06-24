const sgMail = require('@sendgrid/mail');
const keys = require('../../config/keys');

module.exports = app => {
  app.get('/api/reset_password', async (req, res) => {
    const { email } = req.query;
    const email_config = {
      from: 'noreply@zinnotech.com',
      to: email,
      hideWarnings: true
    };

    const data = {
      ...email_config,
      subject: 'Reset your password for Intellian',
      html: `
            <p>Hello</p>
            <p>We've received a request to reset your password.</p>
            <p>Click the button below to setup a new password. This link will expire in 1 hour.</p>
            <a href='https://www.google.com'>Reset password</a>
            <p>If you didn't ask to reset your password, please ignore this email.</p>
            <p>Thank you,</p>
            <p>Your Intellian team</p>
          `
    };

    try {
      await sgMail.setApiKey(keys.sendgrid_api_key);
      await sgMail.send(data);
      return res.status(200).send({ message: 'Password reset email successfully sent' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};