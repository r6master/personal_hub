const config = require("../../config/keys");
const query = require("../query");
const email = require("../utils/email_transporter");
const storage = require("../utils/storage");
const firebase = require("../utils/firebase_transporter");

const logger = require("./logger")("/utils/notification.js");

const defaultEmailAddress = process.env.MAIL_USER || "noreply@zinnospace.com";

async function sendPush(notification) {
    await firebase.sendPush(notification);
}

async function sendInApp(receiverID, notification) {
    await firebase.addData(["users", receiverID, "notifications"], notification);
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
    encryptedSpaceAddress,
    spaceID,
    module_name,
    title,
    description,
    creator
) {
    const notiSubject = 'Space invitation';
    const notiDesc = `You are invited to ${title}`

    try {
        const user = await getSenderReceiverInfo(senderID, receiverID);

        // send email
        if (config.notification_email) {
            //requisites : email address
            if (user) {
                const emailNoti = {
                    subject: notiSubject,
                    from: defaultEmailAddress,
                    to: user.receiver.email,
                    html: `
                    <p>${user.sender.first_name} ${user.sender.last_name} invited you a space.</p>
                    <p>Press this button to move to join the space.</p>	
                    <a href='${config.server_address}/api/space_join_qr?qr=${encryptedSpaceAddress}&module_name=${module_name}' style='text-decoration: none;'>
                        <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none; color: white'>Join</button>
                    </a>		
                    <p>Title: ${title}</p>
                    <p>Description: ${description}</p>
                    <p>Thank you</p>
                    `,
                };

                await sendEmail(emailNoti);
            } else {
                throw new Error("can not find user info");
            }
        }

        // send inapp
        if (config.notification_inapp) {
            //requisites : user id

            const inappNoti = {
                title: notiSubject,
                desc: notiDesc,
                time_created: Date.now(),
                time_read: null,
                sender_id: senderID,
                first_name: user.sender.first_name,
                last_name: user.sender.last_name,
                profile_url: await storage.convertResourceAddress(user.sender.profile_url),
                space_id: spaceID,
                url: `${config.server_address}/api/space_join_qr?qr=${encryptedSpaceAddress}&module_name=${module_name}`,
            };

            await sendInApp(receiverID, inappNoti);
        }

        //send push
        if (config.notification_push) {
            //requisites : device token
            //get user's device token
            let tokenResult = await query.get_push_token(receiverID);
            if(tokenResult.rowCount > 0) {
                const tokens = tokenResult.rows.map(row=>row.token);

                const message = {
                    data: {
                        space_id: spaceID,
                        first_name: user.sender.first_name,
                        last_name: user.sender.last_name,
                        profile_url: user.sender.profile_url ? user.sender.profile_url : '',
                    },
                    android: {
                        notification: {
                            title: notiSubject,
                            body: notiDesc,
                        },
                    },
                    apns: {
                        payload: {
                            aps: {
                                "content-available" : 1,
                                alert: {
                                    title: notiSubject,
                                    body: notiDesc,
                                },
                            },
                        },
                    },
                    tokens,
                };

                const pushResult = await sendPush(message);
            }
        }
    } catch (e) {
        logger.error(e.message);
    }
}

async function sendHUBInvitation(senderCompanyName, receiverEmail) {
    const subject = "zinnoSPACE invitation";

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
    const subject = "Please verify your email for zinnoSPACE";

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
    const subject = "Please verify your email for zinnoSPACE";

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
    const subject = "zinnoSPACE note mention";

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
                throw new Error("can not find user info");
            }
        }
    } catch (e) {
        logger.error(e.message);
    }
}

async function sendSpaceCompanyInvite(email, company_id, company_name, sender) {
    const subject = "zinnoSPACE invitation";

    try {
        // send email
        if (config.notification_email) {
            //requisites : email address
            const emailNoti = {
                subject,
                from: defaultEmailAddress,
                to: email,
                html: `<table center style="border: 1px solid black; color: #000;">
                <tbody>
                    <tr>
                        <td center>
                            <div style="width: 690px; margin:0 auto;">
                                <table left style="width: 690px; margin-top:32px; margin-bottom:32px; font-family:'Open Sans', sans-serif; -webkit-text-size-adjust:100%;">
                                    <tbody>
                                        <tr>
                                            <td style="padding: 16px; font-weight: 800; font-size:20px; color: #000;">
                                                zinnoSpace
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="padding: 16px; font-size: 15px; color: #000;" center>
                                                <strong style="font-weight: 800; text-decortaion: none;">${sender}</strong>
                                                has invited you to the 
                                                <strong style="font-weight: 800;">${company_name}</strong>
                                                <div style="width:300px; margin-top:24px; background:#3E7BFA; line-height:40px; border-radius:20px; pointer-events: auto; border: none;">
                                                    <a href="${config.server_address}/signup?company_id=${company_id}&email=${email}"
                                                        style="display:block; font-size:17px; font-weight:600; text-align:center; color:#fff; text-decoration:none">
                                                        Accept Invitation
                                                    </a>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>`,
            };
            await sendEmail(emailNoti);
        }

        // hub invitation can not send inapp or push notifications
    } catch (e) {
        logger.error(e.message);
    }
}

async function sendZinnoSpaceInvite(email, company_name, sender) {
    const subject = "zinnoSPACE invitation";

    try {
        // send email
        if (config.notification_email) {
            //requisites : email address
            const emailNoti = {
                subject,
                from: defaultEmailAddress,
                to: email,
                html: `<table center style="border: 1px solid black; color: #000;">
                <tbody>
                    <tr>
                        <td center>
                            <div style="width: 690px; margin:0 auto;">
                                <table left style="width: 690px; margin-top:32px; margin-bottom:32px; font-family:'Open Sans', sans-serif; -webkit-text-size-adjust:100%;">
                                    <tbody>
                                        <tr>
                                            <td style="padding: 16px; font-weight: 800; font-size:20px; color: #000;">
                                                zinnoSpace
                                            </td>
                                        </tr>
                                        <tr>
                                            <td style="padding: 16px; font-size: 15px;" center>
                                                <strong style="font-weight: 800; text-decortaion: none;">${sender}</strong>
                                                has assigned you as a member of 
                                                <strong style="font-weight: 800;">${company_name}</strong>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>`,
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
    sendZinnoSpaceInvite,
};
