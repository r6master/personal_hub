const passport = require('passport');
const LocalStrategy = require('passport-local');
const bcrypt = require('bcrypt');
const query = require('../query');

passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
  try {
    const user = await query.get_user_by_value('email', email);

    // Send error if email is not found
    if (user.rowCount === 0) {
      const err = new Error('Provided email is not found.');
      err.statusCode = 401;
      return done(err);
    }

    // Compare hashed password from DB to password provided by user
    const match = await bcrypt.compare(password, user.rows[0].password);

    // If correct email & password is given, login user
    if (match) {
      return done(null, user);
    }

    // Send error if password provided by user is incorrect
    const err = new Error('The password provided is incorrect.');
    err.statusCode = 401;
    return done(err);
  } catch (err) {
    return done(err);
  }
}));

// Create session for logged in user with user id  
passport.serializeUser((user, done) => {
  done(null, user.rows[0].id);
});

// Find currently logged in user with id, and attach that data to req.user
passport.deserializeUser(async (id, done) => {
  const user = await query.get_user_by_value('id', id);
  done(null, user.rows[0]);
});