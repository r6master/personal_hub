const {RtcTokenBuilder, RtmTokenBuilder, RtcRole, RtmRole} = require('agora-access-token');
const {encodeAES, decodeAES} = require('../utils/cipher');
const logger = require('./logger')('agora.js');

function issueToken(channelName, userID) {
    try {
        const uid = 0;
        const role = RtcRole.PUBLISHER;
        const expirationTimeInSeconds = 3600;
        const currentTimestamp = Math.floor(Date.now() / 1000);
        const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;
        const appID = encodeAES(process.env.AGORA_APP_ID);
        const cert = encodeAES(process.env.AGORA_CERT);
    
        const token = RtcTokenBuilder.buildTokenWithUid(appID, cert, channelName, uid, role, privilegeExpiredTs);
        logger.info('Token with integer number Uid: ' + token);
    
        let tokenInfo = 
        {
            agora_channel_name: channelName,
            zinnospace_userid: userID,
            agora_appid: appID,
            agora_app_certification: cert,
            uid,
            token
        };
    
        return tokenInfo;
    } catch (error) {
        logger.error(error.message);
        return null;
    }

}

module.exports = {
    issueToken,
}