const proxy = require('http-proxy-middleware');

module.exports = app => {
  app.use(proxy(
    [
      '/api',
      '/etc',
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