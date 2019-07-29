const passport = require('passport');
const LocalStrategy = require('passport-local');
const bcrypt = require('bcrypt');
const User = require('../models/User');

// Create session for logged in user  
passport.serializeUser((user, done) => {
  done(null, user);
});

// Attach loggedin user data to req.user
passport.deserializeUser((user, done) => {
  done(null, user);
});

passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
  try {
    const user = await User.findOne({ where: { email } });

    // Send error if email is not found
    if (!user) {
      const err = new Error('Provided email is not found.');
      err.statusCode = 401;
      return done(err);
    }

    // Compare hashed password from DB to password provided by user
    const match = await bcrypt.compare(password, user.password);

    // If correct email & password is given, login user
    if (match) {
      return done(null, user);
    }

    // Send error if either email or password provided by user is incorrect
    const err = new Error('The password provided is incorrect.');
    err.statusCode = 401;
    return done(err);
  } catch (err) {
    return done(err);
  }
}));