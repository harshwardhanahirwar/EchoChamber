const { RtcTokenBuilder, RtcRole } = require('agora-access-token');

const generateToken = (channelName, uid, role = RtcRole.PUBLISHER) => {
  const appId = process.env.AGORA_APP_ID;
  const appCertificate = process.env.AGORA_PRIMARY_CERTIFICATE;
  
  if (!appId || !appCertificate) {
    throw new Error('Agora App ID or Certificate is missing');
  }

  // Token expires in 2 hours
  const expirationTimeInSeconds = 3600 * 2;
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

  const token = RtcTokenBuilder.buildTokenWithUid(
    appId,
    appCertificate,
    channelName,
    uid,
    role,
    privilegeExpiredTs
  );

  return { token, appId };
};

module.exports = { generateToken };
