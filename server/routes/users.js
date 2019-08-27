const query = require('../query');

module.exports = app => {
  app.get('/api/users', async (req, res) => {
    try {
      const users = await query.get_all_users();
      return res.status(200).send(users.rows);
    } catch (err) {
      return res.status(400).send(err);
    }

  });
  app.get('/api/users/:id', async (req, res) => {
    const { id } = req.params;
    try {
      const user = await query.get_user_by_value('id', id);
      return res.status(200).send(user.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};