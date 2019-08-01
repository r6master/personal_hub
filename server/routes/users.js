const query = require('../query');

module.exports = app => {
  app.get('/api/users', query.getUsers);
  app.get('/api/users/:id', query.getUserById);
};