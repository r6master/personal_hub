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

  app.put('/api/presentation_start', AUTHENTICATE, async (req, res) => {
    try {
      const presentation_ref = firestore
        .collection('presentation')
        .doc(req.body.presentation_id);
      await presentation_ref.update({ time_start: Date.now() });
      return res.status(200).send('success');
    } catch (error) {
      return res.status(200).send('fail');
    }
  });

  app.put('/api/presentation_finish', AUTHENTICATE, async (req, res) => {
    try {
      const presentation_ref = firestore
        .collection('presentation')
        .doc(req.body.presentation_id);
      await presentation_ref.update({ time_finish: Date.now() });
      return res.status(200).send('success');
    } catch (error) {
      return res.status(200).send('fail');
    }
  });
};
