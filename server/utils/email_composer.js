const config = require("../../config/keys");
const transporter = require("../utils/email_transporter");

const logger = require("./logger")("email_composer.js");

const defaultEmailAddress = 'noreply@zinnotech.com';

function composeSpaceInvitation(sender, spaceAddress, spacePassword) {
	const mailOptions = {
		subject: "zinnoVERSE Space invitation",
		html: `
		<p>We invite you to that space.</p>
		<p>Press this button to move to that space.</p>	
		<a href='${config.server_address}/api/space_join?address=${spaceAddress}' style='text-decoration: none;'>
			<button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none; color: white'>Join</button>
		</a>		
		<p>Address: ${spaceAddress}</p>
		<p>Password: ${spacePassword ? spacePassword : 'N/A'}</p>
		<p>Thank you,</p>
		<p>FROM ${sender}</p>
		`
	};
    return mailOptions;
}

async function send(senderEmail, receiverEmail, emailBody) {
	try {
		emailBody['from'] = senderEmail ? senderEmail : defaultEmailAddress;
		emailBody['to'] = receiverEmail;

		await transporter.sendMail(emailBody);

		logger.info(`Verification email sent: ${receiverEmail}`);
	}catch (e) {
		logger.error(e.message);
	}
}

module.exports = {
  composeSpaceInvitation,
  send
}