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

async function sendSpaceCompanyInvite(email, company_id, company_name) {
  const subject = 'zinnoSPACE invitation';

  try {
    // send email
    if (config.notification_email) {
      //requisites : email address
      const emailNoti = {
        subject,
        from: defaultEmailAddress,
        to: email,
        html: `<div style='border: 1px solid black; padding: 16px; gap: 32px; display: flex; flex-direction: column; width: 300px;'>
                <div style='font-family: 'Open Sans', sans-serif;
                display: flex;
                align-items: center;
                gap: 3px;'>
                <img src="/ZinnoSpaceIcon.svg" />
                    <span style='font-weight: 800;'>zinnoSpace</span>
                </div>
                <div style='padding-left: 9px;'>
                    <span style='font-weight: 800;'>${email}</span> 
                    has invited you to the 
                    <span style='font-weight: 800;'>${company_name}</span>
                    </div>
                <div style='display: flex;
                            justify-content: center;
                            height: 35px;'
                >
                <a href='${config.server_address}/signup?company_id=${company_id}' style='text-decoration: none;'>
                    <button style='cursor: pointer;
                        width: 115px;
                        height: 35px;
                        border: none;
                        background: #3E7BFA;
                        border-radius: 8px;
                        color: #FFFFFF;
                        pointer-events: auto;
                        border: unset'>
                        Accept Invitation
                    </button>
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

async function sendZinnoSpaceInvite(email, company_name) {
    const subject = 'zinnoSPACE invitation';

    try {
      // send email
    if (config.notification_email) {
        //requisites : email address
        const emailNoti = {
        subject,
        from: defaultEmailAddress,
        to: email,
        html: `<div style='border: 1px solid black; padding: 16px; gap: 32px; display: flex; flex-direction: column; width: 300px;'>
                <div style='font-family: 'Open Sans', sans-serif;
                display: flex;
                align-items: center;
                gap: 3px;'>
                <img src="/ZinnoSpaceIcon.svg" />
                    <span style='font-weight: 800;'>zinnoSpace</span>
                </div>
                <div style='padding-left: 9px;'>
                    <span style='font-weight: 800;'>${email}</span> 
                    has assigned you as a member of 
                    <span style='font-weight: 800;'>${company_name}</span>
                    </div>
                <div style='display: flex;
                            justify-content: center;
                            height: 35px;'
                >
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
  sendSpaceCompanyInvite,
  sendZinnoSpaceInvite
};
