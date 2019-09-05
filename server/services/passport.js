const passport = require('passport');
const LocalStrategy = require('passport-local');
const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const bcrypt = require('bcrypt');
const query = require('../query');

const jwt_options = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: 'supersecretkey',
  passReqToCallback: true
};

passport.use(new JwtStrategy(jwt_options, async (req, payload, done) => {
  try {
    // Find user by email from db and get user's company & role
    const user = await query.get_user_by_value('email', payload.email);
    const user_role_company = await query.get_user_by_role_company_by_value('email', payload.email);
    // Merge user & user_role_company objects into one
    const user_data = { ...user.rows[0], ...user_role_company.rows[0] };

    // Send error if user is not found
    if (user.rowCount === 0) {
      const err = new Error('Provided email is not found.');
      err.statusCode = 401;
      return done(err);
    } else {
      // Set req.user to user_data. Any routes that use passport.authenticate('jwt') middleware can now have access to req.user object
      req.user = user_data;
      return done(null, req.user);
    }
  } catch (err) {
    return done(err);
  }
}));

passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
  try {
    // Find user by email from db
    const user = await query.get_user_by_value('email', email);

    // Send error if user is not found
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