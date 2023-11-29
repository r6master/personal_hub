// 개발환경에서 api proxy 구축하는 로직
// 예) http://localhost:3000/api/users 요청시 http://localhost:5000/api/users 로 요청을 변경해줌

const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = app => {
    app.use(
        createProxyMiddleware(
            [
                '/audio/**',
                '/api/**',
                '/ar/**',
                '/etc/**',
                '/image/**',git,
                '/quick_capture/**',
                '/model/**',
                '/pdf/**',
                '/video/**',
                '/contents/**',
                '/note/**',
            ],
            {
                target: 'http://localhost:5000',
            },
        ),
    );
    app.use(
        createProxyMiddleware('/socket.io/space', {
            target: 'ws://localhost:4000',
            changeOrigin: true,
            ws: true,
        }),
    );
    app.use(
        createProxyMiddleware(
            [
                '/landing_page',
            ],
            {
                target: 'http://localhost:3001',
                changeOrigin: true,
            },
        ),
    );
};
