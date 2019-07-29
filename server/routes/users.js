const User = require('../models/User');
const requireAuth = require('../middlewares/requireAuth');
const requireAdmin = require('../middlewares/requireAdmin');

module.exports = app => {
  app.get('/api/users', requireAuth, requireAdmin, async (req, res) => {
    try {
      const request = await User.findAll({});
      res.status(200).send(request);
    } catch (error) {
      res.status(400).send(error);
    }
  });

  app.get('/api/users/:id', requireAuth, requireAdmin, async (req, res) => {
    const { id } = req.params;
    try {
      const request = await User.findOne({ where: { id } });
      res.status(200).send(request);
    } catch (error) {
      res.status(400).send(error);
    }
  });
};