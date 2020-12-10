const proxy = require('http-proxy-middleware');

module.exports = app => {
  app.use(
    proxy(
      ['/audio', '/api', '/ar', '/etc', '/image', '/model', '/pdf', '/video'],
      {
        target: 'http://localhost:5000',
      }
    )
  );
};
