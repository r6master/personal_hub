const config = require("../../config/keys");
const transporter = require("../utils/email_transporter");

const logger = require("./logger")("email_composer.js");

const defaultEmailAddress = 'noreply@zinnotech.com';

function composeSpaceInvitation(sender, spaceAddress, spacePassword, user_id) {
	let mailBody = {
		subject: "zinnoVERSE Space invitation",
		html: `
		<p>We invite you to that space.</p>
		<p>Press this button to move to that space.</p>	
		<a href='${config.server_address}/space/view/address=${spaceAddress}&user_id=${user_id}' style='text-decoration: none;'>
			<button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none; color: white'>Join</button>
		</a>		
		<p>Address: ${spaceAddress}</p>
		<p>Password: ${spacePassword ? spacePassword : 'N/A'}</p>
		<p>Thank you,</p>
		<p>FROM ${sender}</p>
		`
	};
    return mailBody;
}

function composeHubInvitation(sender) {
	let mailBody = {
		subject: `Invitation from ${sender}`,
        html: `
          <p>You have been invited to join ${sender} from zinnoHUB.</p>
          <p>Click the link below to create your account and get started.</p>
          <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none'>
            <a href='${config.server_address}' style='text-decoration: none; color: white'>GO TO ZINNOHUB</a>
          </button>
          <p>If you were not expecting an inivitation from ${sender}, you can discard this email.</p>
          <p>Thank you,</p>
          <p>Your zinnoHUB team.</p>
        `
	};
    return mailBody;
}

function composeEmailVerification(token) {
	let mailBody = {
		subject: 'Please verify your email for zinnoHUB',
		html: `
		<p>We've received a request to verify your email account.</p>
		<p>Click the link below to verify the email address. This link will expire in 1 hour.</p>
		<button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none'>
		  <a href='${config.server_address}/api/request_verification?token=${token}' style='text-decoration: none; color: white'>VERIFY</a>
		</button>
		<p>If you didn't ask for verification, you can discard this email.</p>
		<p>Thank you,</p>
		<p>Your zinnoHUB team</p>
	  `
	};
    return mailBody;
}

function composePasswordReset(token) {
	let mailBody = {
		subject: 'Reset your password for zinnoHUB',
		html: `
		<p>We've received a request to reset your password.</p>
		<p>Click the link below to setup a new password. This link will expire in 1 hour.</p>
		<a href='${config.server_address}/api/reset_password?token=${token}' style='text-decoration: none;'>
		  <button style='padding: 1em; background-color: #ff4f00; border-radius: 0.5em; border: none; color: white'>RESET</button>
		</a>
		<p>If you didn't ask to reset your password, you can discard this email.</p>
		<p>Thank you,</p>
		<p>Your zinnoHUB team.</p>
	  `
	};
    return mailBody;
}

async function send(senderEmail, receiverEmail, emailBody) {
	try {
		emailBody['from'] = senderEmail ? senderEmail : defaultEmailAddress;
		emailBody['to'] = receiverEmail;

		await transporter.sendMail(emailBody);

		logger.info(`email sent successfully: ${receiverEmail}`);

		return true;
	}catch (e) {
		logger.error(e.message);

		return false;
	}
}

module.exports = {
  composeSpaceInvitation,
  composeHubInvitation,
  composeEmailVerification,
  composeEmailVerification,
  composePasswordReset,
  send
}