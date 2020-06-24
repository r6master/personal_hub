const sgMail = require('@sendgrid/mail');
const keys = require('../../config/keys');
const query = require('../query');

module.exports = app => {
  app.post('/api/reset_password', async (req, res) => {
    const { email, name } = req.body;

    const is_valid_email = await query.get_user_by_value('email', email);

    if (is_valid_email.rowCount === 0) return res.status(200).send({ message: 'Error: Email not found' });
    if (is_valid_email.rows[0].first_name.toLowerCase() !== name.toLowerCase()) return res.status(200).send({ message: 'Error: First name does not match' });

    const email_config = {
      from: 'noreply@zinnotech.com',
      to: email,
      hideWarnings: true
    };

    const data = {
      ...email_config,
      subject: 'Reset your password for Intellian',
      html: `
            <p>Hello,</p>
            <p>We've received a request to reset your password.</p>
            <p>Click the link below to setup a new password. This link will expire in 1 hour.</p>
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