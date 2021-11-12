const express = require("express");
const {
    createServer
} = require("http");
const {
    Server
} = require("socket.io");

const app = express();
const httpServer = createServer(app);
const io = new Server();

io.on("connection", (socket) => {
    socket.join(socket.handshake.query.room);
    io.sockets.in(socket.handshake.query.room).emit('message', `${socket.handshake.query.name}님이 입장하셨습니다.`);
});

httpServer.listen(4000);