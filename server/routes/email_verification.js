module.exports = app => {
  app.get('/api/request_verification', async (req, res) => {
    try {
      console.log(req.query)
      return res.status(200).send({ message: 'Email verification sent' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};