const proxy = require('http-proxy-middleware');

module.exports = app => {
  app.use(proxy(
    [
      '/api',
      '/image',
      '/model',
      '/pdf',
      '/video',
      '/icon',
      '/profile'
    ],
    { target: 'http://localhost:5000' }
  ));
};