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
const onlineUser = [];

// space 참가
io.on("connection", (socket) => {
    socket.join(socket.handshake.query.address);
    io.sockets.in(socket.handshake.query.address).emit('message', `${socket.handshake.query.name} enter`);
    onlineUser.push({
        user_id: socket.handshake.query.id,
        address: socket.handshake.query.address,
        socket_id: socket.id
    });
});

// space 나가기
io.on("disconnection", (socket) => {
    const idx = onlineUser.findIndex((element) => element.socket_id == socket.id)
    onlineUser.splice(idx,1);
    io.in(socket.id).socketsLeave(socket.handshake.query.address);
    io.sockets.in(socket.handshake.query.address).emit('message', `${socket.handshake.query.name} exit`);
});

exports.syncRoom = (address, data) => {
    io.sockets.in(address).emit('room', data);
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
    onlineUser.splice(idx,1);
}


httpServer.listen(4000);