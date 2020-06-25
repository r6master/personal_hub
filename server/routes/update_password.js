const bcrypt = require('bcryptjs');
const query = require('../query');

module.exports = app => {
  app.post('/api/update_password', async (req, res, next) => {
    try {
      const { password, id } = req.body;
      bcrypt.hash(password, 8, async (err, hash) => {
        if (err) return next(err)
        await query.update_user_password(hash, id);
        return res.status(200).send(`
          <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
            <div>
              <img src='/intellian-logo.png' alt='logo' />
            </div>
            <div>
              <p>Your password has been updated successfully!</p>
              <a href='http://localhost:3000' style='text-decoration: none;'>
                <button style='padding: 1em; background-color: #3f51b5; border-radius: 0.5em; border: none; color: white'>Go to login</button>
              </a>
            </div>
          </div>
        `);
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
}