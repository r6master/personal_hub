// GMAIL SMTP 설정

const nodemailer = require('nodemailer');
const { google } = require('googleapis');
const OAuth2 = google.auth.OAuth2;
const keys = require('../../config/keys');

const oauth2Client = new OAuth2(
  keys.client_id,
  keys.client_secret,
  'https://developers.google.com/oauthplayground'
);

oauth2Client.setCredentials({ refresh_token: keys.refresh_token });

const accessToken = oauth2Client.getAccessToken();
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: 'zinnotech01@zinnotech.com',
    clientId: keys.client_id,
    clientSecret: keys.client_secret,
    refreshToken: keys.refresh_token,
    accessToken,
  },
});

module.exports = transporter;
