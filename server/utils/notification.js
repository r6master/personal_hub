const config = require('../../config/keys');
const query = require('../query');
const email = require('../utils/email_transporter');
const firebase = require('../utils/firebase_transporter');

const logger = require('./logger')('/utils/notification.js');

const defaultEmailAddress = process.env.MAIL_USER;

async function sendPush(notification) {
  await firebase.sendPush(notification);
}

async function sendInApp(receiverID, notification) {
  await firebase.addData(['users', receiverID, 'notification'], notification);
}

async function sendEmail(notification) {
  try {
    await email.sendMail(notification);
  } catch (e) {
    logger.error(e.message);
  }
}

async function getSenderReceiverInfo(senderID, receiverID) {
  const senderResult = await query.get_user_info(senderID);
  const receiverResult = await query.get_user_info(receiverID);

  if (senderResult.rows.length > 0 && receiverResult.rows.length) {
    return {
      sender: senderResult.rows[0],
      receiver: receiverResult.rows[0],
    };
  } else {
    return null;
  }
}

async function sendSpaceInvitation(
  senderID,
  receiverID,
  spaceAddress,
  module_name,
  title,
  description,
  creator
) {
  const subject = 'zinnoSPACE Space invitation';

  try {
    const user = await getSenderReceiverInfo(senderID, receiverID);

    // send email
    if (config.notification_email) {
      //requisites : email address
      if (user) {
        const emailNoti = {
          subject,
          from: defaultEmailAddress,
          to: user.receiver.email,
          html: `
                    <p>${user.sender.first_name} ${user.sender.last_name} sent an invitation.</p>
                    <p>Press this button to move to that space.</p>	
                    <a href='${config.server_address}/api/space_join_qr?qr=${spaceAddress}&module_name=${module_name}' style='text-decoration: none;'>
                        <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none; color: white'>Join</button>
                    </a>		
                    <p>Space Title: ${title}</p>
                    <p>Space Description: ${description}</p>
                    <p>Space Creator: ${creator}</p>
                    <p>Thank you</p>
                    `,
        };

        await sendEmail(emailNoti);
      } else {
        throw new Error('can not find user info');
      }
    }

    // send inapp
    if (config.notification_inapp) {
      //requisites : user id

      const inappNoti = {
        title: subject,
        desc: `${user.sender.first_name} ${user.sender.last_name} invited you a space(${spaceAddress})`,
        time_created: Date.now(),
        time_read: null,
        senderID,
        first_name: user.sender.first_name,
        last_name: user.sender.last_name,
        profile_url: user.sender.profile_url,
        url: `${config.server_address}/api/space_join_qr?qr=${spaceAddress}&module_name=${module_name}`,
      };

      await sendInApp(receiverID, inappNoti);
    }

    //send push
    if (config.notification_push) {
      //requisites : device token
      //get user's device token
      let tokenResult = await query.get_user_token(receiverID);

      for (let i = 0; i < tokenResult.rowCount; i++) {
        const token = tokenResult.rows[i].token;

        const message = {
          notification: {
            title: subject,
            body: `${user.sender.first_name} ${user.sender.last_name} invited you a space(${spaceAddress})`,
          },
          token,
        };

        const pushResult = await sendPush(message);
      }
    }
  } catch (e) {
    logger.error(e.message);
  }
}

async function sendHUBInvitation(senderCompanyName, receiverEmail) {
  const subject = 'zinnoSPACE invitation';

  try {
    // send email
    if (config.notification_email) {
      //requisites : email address
      const emailNoti = {
        subject,
        from: defaultEmailAddress,
        to: receiverEmail,
        html: `
                    <p>${senderCompanyName} sent you an invitation to join zinnoSPACE.</p>
                    <p>Click the link below to create your account and get started.</p>
                    <a href='${config.server_address}' style='text-decoration: none; color: white'>
                    <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none'>
                        GO TO zinnoSPACE
                    </button>
                    </a>
                    <p>If you were not expecting an inivitation from ${senderCompanyName}, you can discard this email.</p>
                    <p>Thank you,</p>
                    <p>Your zinnoSPACE team.</p>
                `,
      };
      await sendEmail(emailNoti);
    }

    // hub invitation can not send inapp or push notifications
  } catch (e) {
    logger.error(e.message);
  }
}

async function sendEmailVerification(receiverEmail, token) {
  const subject = 'Please verify your email for zinnoSPACE';

  try {
    // send email
    if (config.notification_email) {
      //requisites : email address
      const emailNoti = {
        subject,
        from: defaultEmailAddress,
        to: receiverEmail,
        html: `
                    <p>We've received a request to verify your email account.</p>
                    <p>Click the link below to verify the email address. This link will expire in 1 hour.</p>
                    <a href='${config.server_address}/api/request_verification?token=${token}' style='text-decoration: none; color: white'>
                    <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none'>
                    VERIFY
                    </button>
                    </a>
                    <p>If you didn't ask for verification, you can discard this email.</p>
                    <p>Thank you,</p>
                    <p>Your zinnoSPACE team</p>
                `,
      };
      await sendEmail(emailNoti);
    }

    // email verification can not send inapp or push notifications
  } catch (e) {
    logger.error(e.message);
  }
}

async function sendPasswordReset(receiverEmail, token) {
  const subject = 'Please verify your email for zinnoSPACE';

  try {
    // send email
    if (config.notification_email) {
      //requisites : email address
      const emailNoti = {
        subject,
        from: defaultEmailAddress,
        to: receiverEmail,
        html: `
                    <p>We've received a request to reset your password.</p>
                    <p>Click the link below to setup a new password. This link will expire in 1 hour.</p>
                    <a href='${config.server_address}/api/reset_password?token=${token}' style='text-decoration: none;'>
                    <button style='padding: 1em; background-color: #ff4f00; border-radius: 0.5em; border: none; color: white'>RESET</button>
                    </a>
                    <p>If you didn't ask to reset your password, you can discard this email.</p>
                    <p>Thank you,</p>
                    <p>Your zinnoSPACE team.</p>
                `,
      };
      await sendEmail(emailNoti);
    }

    // PasswordReset can not send inapp or push notifications
  } catch (e) {
    logger.error(e.message);
  }
}

async function sendSpaceNoteMention(senderID, receiverID, title) {
  const subject = 'zinnoSPACE note mention';

  try {
    const user = await getSenderReceiverInfo(senderID, receiverID);

    // send email
    if (config.notification_email) {
      //requisites : email address
      if (user) {
        const emailNoti = {
          subject,
          from: defaultEmailAddress,
          to: user.receiver.email,
          html: `
                    <p>${user.sender.first_name} ${user.sender.last_name} sent an mention.</p>	
                    <p>Space Title: ${title}</p>
                    <p>Thank you</p>
                    `,
        };

        await sendEmail(emailNoti);
      } else {
        throw new Error('can not find user info');
      }
    }
  } catch (e) {
    logger.error(e.message);
  }
}

async function sendSpaceCompanyInvitation(email, company_id) {
  const subject = 'zinnoSPACE invitation';

  try {
    // send email
    if (config.notification_email) {
      //requisites : email address
      const emailNoti = {
        subject,
        from: defaultEmailAddress,
        to: email,
        html: `<div class="EmailBox">
                <div class="EmailHeader">
                    <svg
                    width=40
                    height=40
                    viewBox="0 0 40 40"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path opacity="0.7" d="M20.4018 13.891C21.4655 13.891 22.3278 13.0199 22.3278 11.9455C22.3278 10.871 21.4655 10 20.4018 10C19.3381 10 18.4758 10.871 18.4758 11.9455C18.4758 13.0199 19.3381 13.891 20.4018 13.891Z" fill="#3E7BFA" />
                    <path opacity="0.7" d="M13.7949 17.7386C14.8586 17.7386 15.7209 16.8676 15.7209 15.7931C15.7209 14.7187 14.8586 13.8477 13.7949 13.8477C12.7312 13.8477 11.8689 14.7187 11.8689 15.7931C11.8689 16.8676 12.7312 17.7386 13.7949 17.7386Z" fill="#3E7BFA" />
                    <path opacity="0.7" d="M13.7893 25.4419C14.8529 25.4419 15.7152 24.5708 15.7152 23.4964C15.7152 22.4219 14.8529 21.5509 13.7893 21.5509C12.7256 21.5509 11.8633 22.4219 11.8633 23.4964C11.8633 24.5708 12.7256 25.4419 13.7893 25.4419Z" fill="#3E7BFA" />
                    <path opacity="0.7" d="M20.3913 29.2975C21.455 29.2975 22.3173 28.4264 22.3173 27.352C22.3173 26.2775 21.455 25.4065 20.3913 25.4065C19.3276 25.4065 18.4653 26.2775 18.4653 27.352C18.4653 28.4264 19.3276 29.2975 20.3913 29.2975Z" fill="#3E7BFA" />
                    <path opacity="0.7" d="M26.9982 25.4508C28.0619 25.4508 28.9242 24.5798 28.9242 23.5053C28.9242 22.4308 28.0619 21.5598 26.9982 21.5598C25.9346 21.5598 25.0723 22.4308 25.0723 23.5053C25.0723 24.5798 25.9346 25.4508 26.9982 25.4508Z" fill="#3E7BFA" />
                    <path opacity="0.7" d="M27.0029 17.7467C28.0666 17.7467 28.9289 16.8757 28.9289 15.8012C28.9289 14.7267 28.0666 13.8557 27.0029 13.8557C25.9392 13.8557 25.0769 14.7267 25.0769 15.8012C25.0769 16.8757 25.9392 17.7467 27.0029 17.7467Z" fill="#3E7BFA" />
                    <path d="M20.3962 22.7888C22.1129 22.7888 23.5046 21.383 23.5046 19.6489C23.5046 17.9148 22.1129 16.509 20.3962 16.509C18.6795 16.509 17.2878 17.9148 17.2878 19.6489C17.2878 21.383 18.6795 22.7888 20.3962 22.7888Z" fill="#3E7BFA" />
                    <path opacity="0.3" d="M7.18802 13.1341C7.84104 13.1341 8.37042 12.5994 8.37042 11.9397C8.37042 11.2801 7.84104 10.7454 7.18802 10.7454C6.535 10.7454 6.00562 11.2801 6.00562 11.9397C6.00562 12.5994 6.535 13.1341 7.18802 13.1341Z" fill="#3E7BFA" />
                    <path opacity="0.3" d="M7.1824 28.5439C7.83543 28.5439 8.36481 28.0092 8.36481 27.3495C8.36481 26.6899 7.83543 26.1552 7.1824 26.1552C6.52938 26.1552 6 26.6899 6 27.3495C6 28.0092 6.52938 28.5439 7.1824 28.5439Z" fill="#3E7BFA" />
                    <path opacity="0.3" d="M33.605 28.552C34.258 28.552 34.7874 28.0172 34.7874 27.3576C34.7874 26.6979 34.258 26.1632 33.605 26.1632C32.952 26.1632 32.4226 26.6979 32.4226 27.3576C32.4226 28.0172 32.952 28.552 33.605 28.552Z" fill="#3E7BFA" />
                    <path opacity="0.3" d="M33.6099 13.1427C34.2629 13.1427 34.7923 12.6079 34.7923 11.9483C34.7923 11.2886 34.2629 10.7539 33.6099 10.7539C32.9569 10.7539 32.4275 11.2886 32.4275 11.9483C32.4275 12.6079 32.9569 13.1427 33.6099 13.1427Z" fill="#3E7BFA" />
                </svg>
                    <span class="CompanyName">zinnoSpace</span>
                </div>
                <div class="EmailContent">
                    <span>USER_NAME </span> 
                    has invited you to the 
                    <span>COMPANY_NAME</span>
                    </div>
                <div class="EmailAction">
                <a href='${config.server_address}/signup?company_id=${company_id}' style='text-decoration: none;'>
                    <button>Accept Invitation</button>
                </div>
            </div>`,
      };
      await sendEmail(emailNoti);
    }

    // hub invitation can not send inapp or push notifications
  } catch (e) {
    logger.error(e.message);
  }
}

function composeHubInvitation(sender) {}

function composeEmailVerification(token) {}

function composePasswordReset(token) {}

module.exports = {
  sendHUBInvitation,
  sendSpaceInvitation,
  sendEmailVerification,
  sendPasswordReset,
  sendSpaceNoteMention,
  sendSpaceCompanyInvitation,
};
