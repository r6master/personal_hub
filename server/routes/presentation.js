const passport = require('passport');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const firestore = require('../utils/firebase');

module.exports = app => {
  app.post('/api/presentation_create', AUTHENTICATE, (req, res) => {
    const new_presentation_ref = firestore.collection('presentation');
    new_presentation_ref
      .add(req.body)
      .then(docRef => res.status(201).send(docRef.id))
      .catch(err => res.status(400).send(err));
  });
};
