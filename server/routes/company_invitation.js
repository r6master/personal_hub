const jwt = require('jsonwebtoken');
const sendmail = require('sendmail')();
const transporter = require('../utils/email_transporter');
const query = require('../query');

module.exports = app => {
  app.get('/api/company_invitation', async (req, res) => {
    const { token } = req.query;
    if (!token)
      return res.status(200).send({ message: 'Error: No token was given' });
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

        const { company_id, company_name, email, first_name } = decoded;
        const user_data = await query.get_user_by_value('email', email);

        if (user_data.rows[0].company_id)
          return res.status(200).send(`
          <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
            <div>
              <img src='/intellian-logo.png' alt='logo' />
            </div>
            <div>
              <p>It looks like your're already a part of a company!</p>
              <p>If you think this is an error, please contact the system administrator.</p>
            </div>
          </div>
      `);

        await query.accept_company_invitation(company_id, email);
        return res.status(200).send(`
          <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
            <div>
              <img src='/intellian-logo.png' alt='logo' />
            </div>
            <div>
              <p>Thank you ${first_name}!</p>
              <p>Your invitation to join ${company_name} has been accepted successfully.</p>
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

  app.post('/api/company_invitation', async (req, res) => {
    const { company_id, email } = req.body;
    const company_data = await query.get_company_by_value('id', company_id);
    const user_data = await query.get_user_by_value('email', email);

    if (user_data.rowCount === 0)
      return res
        .status(200)
        .send({ message: 'Error! User with that email is not found' });
    if (company_data.rowCount === 0)
      return res.status(200).send({ message: 'Error! Company is not found' });

    const { company_id: user_company_id, first_name } = user_data.rows[0];
    const { name: company_name } = company_data.rows[0];

    if (user_company_id === company_id)
      return res.status(200).send({
        message:
          'Error! The user associated with that email is already in the company',
      });
    if (user_company_id)
      return res.status(200).send({
        message:
          'Error! The user associated with that email is already a part of a different company',
      });

    jwt.sign(
      { company_id, company_name, email, first_name },
      'supersecretkey',
      { expiresIn: '1h' },
      async (err, token) => {
        if (err) return res.status(400).send(err);
        try {
          const mail_options = {
            from: 'noreply@zinnotech.com',
            to: email,
            subject: `Invitation from ${company_name}`,
            html: `
            <p>Hello, ${first_name}</p>
            <p>This is an invitation email to join ${company_name}.</p>
            <p>Click the link below to accept the invitation. This link will expire in 1 hour.</p>
            <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none'>
              <a href='http://localhost:5000/api/company_invitation?token=${token}' style='text-decoration: none; color: white'>ACCEPT</a>
            </button>
            <p>If you were not expecting an inivitation from ${company_name}, please ignore this email.</p>
            <p>Thank you,</p>
            <p>Your Intellian team.</p>
          `,
          };
          await transporter.sendMail(mail_options);
          return res
            .status(200)
            .send({ message: 'Invitation email successfully sent' });
        } catch (err) {
          return res.status(400).send(err);
        }
      }
    );
  });
};
