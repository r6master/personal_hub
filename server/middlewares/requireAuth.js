module.exports = (req, res, next) => {
  // If user is logged in, move on to the next middleware
  if (req.user) {
    next();
  } else {
    return res.status(401).send({ error: 'You must login first' });
  }
};