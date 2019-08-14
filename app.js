const express = require('express');
const passport = require('passport');
const helmet = require('helmet');
const cors = require('cors');
const cookieSession = require('cookie-session');
const PORT = process.env.PORT || 5000;

const app = express();

require('./server/services/passport');

// Keep a user logged in for 4 hours
app.use(cookieSession({
  keys: ['supersecretkey'],
  maxAge: 4 * 60 * 60 * 1000,
}));
app.use(passport.initialize());
app.use(passport.session());
app.use(helmet());
app.use(cors());
app.use(express.json());

require('./server/routes/auth')(app);
require('./server/routes/users')(app);
require('./server/routes/scenario')(app);
require('./server/routes/resource')(app);

app.use((err, req, res, next) => {
  // If error code was not provided, default to status code 500
  if (!err.statusCode) {
    err.statusCode = 500;
  }
  res.status(err.statusCode).send(err.message);
});

app.listen(PORT, () => {
  console.log(`Server listening on port: ${PORT}`);
});