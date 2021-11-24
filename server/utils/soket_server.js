const express = require("express");
const {
    createServer
} = require("http");
const {
    Server
} = require("socket.io");
const logger = require('./logger')();

const app = express();
const httpServer = createServer(app);
const io = new Server();
const onlineUser = [];

io.attach(httpServer, {
    pingInterval: 10000,
    pingTimeout: 10000,
    cookie: false
});

const httpProxy = require("http-proxy");

httpProxy
    .createProxyServer({
        target: "http://localhost:4100",
        ws: true,
    })
    .listen(4000);


// space 참가
io.on("connection", (socket) => {
    socket.join(socket.handshake.query.address);
    io.sockets.in(socket.handshake.query.address).emit('message', `${socket.handshake.query.id} enter`);
    onlineUser.push({
        user_id: socket.handshake.query.id,
        address: socket.handshake.query.address,
        socket_id: socket.id
    });
    // space 나가기
    socket.on("disconnect", (reason) => {
        const idx = onlineUser.findIndex((element) => element.socket_id == socket.id)
        onlineUser.splice(idx, 1);
        io.in(socket.id).socketsLeave(socket.handshake.query.address);
        io.sockets.in(socket.handshake.query.address).emit('message', `${socket.handshake.query.id} exit`);
    });
});

exports.syncRoom = (address, data) => {
    io.sockets.in(address).emit('message', data);
}

exports.syncContents = (address, data) => {
    io.sockets.in(address).emit('contents', data);
}

exports.closeRoom = (address) => {
    io.socketsLeave(address);
}

exports.banUser = (address, user_id) => {
    const socket_id = onlineUser.find((element) => element.address == address && element.user_id == user_id).socket_id;
    const idx = onlineUser.findIndex((element) => element.address == address && element.user_id == user_id);
    io.in(socket_id).socketsLeave(socket.handshake.query.address);
    onlineUser.splice(idx, 1);
}


httpServer.listen(4100, () => {
    logger.info(`Server listening on port: 4000`);
});