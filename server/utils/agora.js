const {
  RtcTokenBuilder,
  RtmTokenBuilder,
  RtcRole,
  RtmRole,
} = require('agora-access-token');
const { encodeAES, decodeAES } = require('../utils/cipher');
const logger = require('./logger')('agora.js');
const query = require('../query');

async function issueToken(channelName, userID) {
  try {
    const uidList = await query.get_agora_uid(channelName);
    const uid = parseInt(
      uidList.rows.find((element) => element.user_id === userID).uid
    );
    const role = RtcRole.PUBLISHER;
    const expirationTimeInSeconds = 3600 * 24;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;
    const appID = process.env.AGORA_APP_ID;
    const cert = process.env.AGORA_CERT;

    const token = RtcTokenBuilder.buildTokenWithUid(
      appID,
      cert,
      channelName,
      uid,
      role,
      privilegeExpiredTs
    );
    logger.info('Token with integer number Uid: ' + token);

    let tokenInfo = {
      agora_channel_name: channelName,
      agora_appid: encodeAES(appID),
      uid: uid,
      token,
      zinnospace_userid: userID,
    };

    return tokenInfo;
  } catch (error) {
    logger.error(error.message);
    return null;
  }
}

module.exports = {
  issueToken,
};
