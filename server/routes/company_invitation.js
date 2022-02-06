const emailComposer = require("../utils/email_composer");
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
      const mailBody = emailComposer.composeSpaceInvitation(company_name);
      emailComposer.send(null, email, mailBody);
    
      return res
        .status(200)
        .send({ is_success:true, message: 'Invitation email successfully sent'});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
