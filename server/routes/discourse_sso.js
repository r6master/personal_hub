const passport = require('passport');
const CryptoJS = require('crypto-js');

module.exports = (app) => {
  app.post(
    '/api/discourse_sso',
    passport.authenticate('local', { session: false }),
    (req, res) => {
      if (!req.user.rows) {
        return res.status(200).send(req.user);
      }

      const { id, email, first_name, last_name } = req.user.rows[0];

      try {
        const nonce = Buffer.from(req.body.sso, 'base64')
          .toString('ascii')
          .split('&')[0]
          .split('nonce=')[1];
        const payload = `nonce=${nonce}&name=${first_name} ${last_name}&email=${email}&external_id=${id}`;
        const base64Data = Buffer.from(payload).toString('base64');
        return res.status(200).send({
          ...req.user.rows[0],
          sso: encodeURIComponent(base64Data),
          sig: CryptoJS.HmacSHA256(base64Data, 'supersecretkey').toString(
            CryptoJS.enc.hex
          ),
        });
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  );
};
