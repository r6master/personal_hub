module.exports = (req, res, next) => {
  // If the role of currently logged in user is admin, move on to the next middleware
  if (req.user.role === 'admin') {
    next();
  } else {
    return res.status(401).send({ error: 'This content is only for admins!' });
  }
};