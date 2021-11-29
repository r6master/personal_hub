const transporter = require('../utils/email_transporter');
const config = require('../../config/keys');
const query = require('../query');

module.exports = app => {
  app.post('/api/company_invitation', async (req, res) => {
    const { company_id, email } = req.body;
    const company_data = await query.get_company_by_value('id', company_id);
    const user_data = await query.get_user_by_value('email', email);

    if (company_data.rowCount === 0) {
      return res
        .status(200)
        .send({ is_success:false, message: 'Company is not found'});
    }

    if (user_data.rowCount > 0) {
      return res.status(200).send({
        is_success:false,
        message: 'User associated with that email is already in our system'
      });
    }

    const { name: company_name } = company_data.rows[0];

    try {
      const mail_options = {
        from: 'noreply@zinnotech.com',
        to: email,
        subject: `Invitation from ${company_name}`,
        html: `
          <p>You have been invited to join ${company_name} from zinnoHUB.</p>
          <p>Click the link below to create your account and get started.</p>
          <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none'>
            <a href='${config.server_address}' style='text-decoration: none; color: white'>GO TO ZINNOHUB</a>
          </button>
          <p>If you were not expecting an inivitation from ${company_name}, you can discard this email.</p>
          <p>Thank you,</p>
          <p>Your zinnoHUB team.</p>
        `,
      };
      await transporter.sendMail(mail_options);
      return res
        .status(200)
        .send({ is_success:true, message: 'Invitation email successfully sent'});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
