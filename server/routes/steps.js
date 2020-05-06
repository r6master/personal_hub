const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/steps', AUTHENTICATE, async (req, res) => {
    try {
      const step_detail = await query.get_step_detail(req.query.jobId);
      const step_attach = step_detail.rows.map(({ attach_title, attach_type, attach_desc, attach_url, resource_id, step_id }) => ({ attach_title, attach_type, attach_desc, attach_url, resource_id, step_id, uid: attach_url }));
      const merged_step = step_detail.rows.reduce((acc, curr) => {
        const duplicate = acc.find(item => item.id === curr.id);
        const { attach_title, attach_type, attach_desc, attach_url, ...withoutAttach } = curr;
        return !duplicate ? acc.concat(withoutAttach) : acc;
      }, []);

      const task_detail = await query.get_task_detail();
      const task_actions = await query.get_task_actions();
      const task_attach = task_detail.rows.map(({ attach_title, attach_type, attach_desc, attach_url, resource_id, task_id }) => ({ attach_title, attach_type, attach_desc, attach_url, resource_id, task_id, uid: attach_url }));
      const merged_task = task_detail.rows.reduce((acc, curr) => {
        const duplicate = acc.find(item => item.id === curr.id);
        const { attach_title, attach_type, attach_desc, attach_url, ...withoutAttach } = curr;
        return !duplicate ? acc.concat(withoutAttach) : acc;
      }, []);

      const data = merged_step.map(step => ({
        ...step,
        attach: step_attach.filter(({ step_id }) => step_id === step.id),
        newAttach: [],
        tasks: merged_task.filter(({ step_id }) => step_id === step.id).map(task => ({
          ...task,
          actions: task_actions.rows.filter(({ task_id }) => task_id === task.id),
          attach: task_attach.filter(({ task_id }) => task_id === task.id),
          newAttach: []
        }))
      }))

      return res.status(200).send(data);
    } catch (err) {
      return res.status(500).send(err);
    }
  });
};