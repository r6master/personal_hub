const passport = require('passport');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const query = require('../query');
const firestore = require('../utils/firebase');
const transporter = require('../utils/email_transporter');

module.exports = app => {
  app.post('/api/presentation_create', AUTHENTICATE, async (req, res) => {
    const { creator_id } = req.body;
    const creator_data = await query.get_user_by_value('id', creator_id);
    const { first_name, last_name } = creator_data.rows[0];
    const new_presentation_ref = firestore.collection('presentation');
    new_presentation_ref
      .add({
        ...req.body,
        creator_name: `${first_name} ${last_name}`,
        controller_id: null,
        controller_name: null,
        time_create: Date.now(),
      })
      .then(docRef => res.status(201).send({is_success:true, id:docRef.id, message:''}))
      .catch(err => res.status(200).send({is_success:false, message:err.message}));
  });

  app.put('/api/presentation_start', AUTHENTICATE, async (req, res) => {
    try {
      const presentation_ref = firestore
        .collection('presentation')
        .doc(req.body.presentation_id);
      await presentation_ref.update({ time_start: Date.now() });
      return res.status(200).send({is_success:true, message:''});
    } catch (error) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/presentation_finish', AUTHENTICATE, async (req, res) => {
    try {
      const presentation_ref = firestore
        .collection('presentation')
        .doc(req.body.presentation_id);
      await presentation_ref.update({ time_finish: Date.now() });
      return res.status(200).send({is_success:true, message:''});
    } catch (error) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/presentation_invite', AUTHENTICATE, async (req, res) => {
    try {
      const { presentation_id, user_id } = req.body;
      const presentation_ref = firestore
        .collection('presentation')
        .doc(presentation_id);
      const doc = await presentation_ref.get();
      const { creator_id } = doc.data();
      const creator_data = await query.get_user_by_value('id', creator_id);
      const { first_name, last_name } = creator_data.rows[0];

      user_id.forEach(async id => {
        const user_ref = firestore.collection('user').doc(id);
        await user_ref.set({ is_online: false });
        await user_ref.collection('notification').add({
          create_time: Date.now(),
          sender_name: `${first_name} ${last_name}`,
          sender_id: creator_id,
          source_type: 'PRESENTATION',
          source_id: presentation_id,
          read_time: null,
          read: false,
          description: null,
          title: 'You have an invitation to join a presentation',
        });

        const user_data = await query.get_user_by_value('id', id);
        const { email } = user_data.rows[0];

        const mail_options = {
          from: 'noreply@zinnotech.com',
          to: email,
          subject: 'Invitation to join a presentation',
          html: `
          <p>${first_name} has invited you to join a presentation.</p>
          <p>Thank you,</p>
          <p>Your zinnoHUB team</p>
        `,
        };

        await transporter.sendMail(mail_options);
      });
      return res.status(200).send({is_success:true, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/presentation_join', AUTHENTICATE, async (req, res) => {
    try {
      let presenting_guide;
      const { guide_id, user_id, user_name, presentation_id } = req.body;
      const presentation_ref = firestore
        .collection('presentation')
        .doc(presentation_id);
      const accessible_guide_list = await query.get_accessible_guide_list(
        user_id
      );

      if (accessible_guide_list.rowCount > 0) {
        presenting_guide = accessible_guide_list.rows.find(
          ({ id }) => id === guide_id
        );
      } else {
        presenting_guide = null;
      }

      if (presenting_guide) {
        await presentation_ref.collection('attendee').doc(user_id).set({
          is_mute: false,
          is_using_mic: true,
          name: user_name,
          time_join: Date.now(),
        });
      } else {
        await presentation_ref.collection('waiting').doc(user_id).set({
          id: user_id,
          name: user_name,
        });
      }
      return res.status(200).send({is_success:true, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/presentation_admit_user', AUTHENTICATE, async (req, res) => {
    try {
      const { presentation_id, user_id, user_name } = req.body;
      const presentation_ref = firestore
        .collection('presentation')
        .doc(presentation_id);
      await presentation_ref.collection('attendee').doc(user_id).set({
        is_mute: false,
        is_using_mic: true,
        name: user_name,
        time_join: Date.now(),
      });
      await presentation_ref.collection('waiting').doc(user_id).delete();
      return res.status(200).send({is_success:true, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/presentation_ban_user', AUTHENTICATE, async (req, res) => {
    try {
      const { presentation_id, node_type, user_id } = req.body;
      const presentation_ref = firestore
        .collection('presentation')
        .doc(presentation_id);
      await presentation_ref
        .collection(node_type.toLowerCase())
        .doc(user_id)
        .delete();
        return res.status(200).send({is_success:true, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/presentation_set_presenter', AUTHENTICATE, async (req, res) => {
    try {
      const { presentation_id, user_id, user_name } = req.body;
      const presentation_ref = firestore
        .collection('presentation')
        .doc(presentation_id);
      await presentation_ref.update({
        controller_id: user_id,
        controller_name: user_name,
      });
      return res.status(200).send({is_success:true, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/presentation_mute', AUTHENTICATE, async (req, res) => {
    try {
      const { presentation_id, user_id } = req.body;
      const presentation_ref = firestore
        .collection('presentation')
        .doc(presentation_id);
      if (user_id) {
        await presentation_ref
          .collection('attendee')
          .doc(user_id)
          .update({ is_mute: true });
      } else {
        const documents = await presentation_ref.collection('attendee').get();
        documents.forEach(doc => doc.ref.update({ is_mute: true }));
      }
      return res.status(200).send({is_success:true, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
