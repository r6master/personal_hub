const express = require("express");
const {
    createServer
} = require("http");
const {
    Server
} = require("socket.io");
const logger = require("./logger")();
const app = express();
const httpServer = createServer(app);
const io = new Server();
const onlineUser = [];
const query = require("../query");
const bcrypt = require("bcryptjs");

io.attach(httpServer, {
    pingInterval: 10000,
    pingTimeout: 10000,
    cookie: false,
});

const httpProxy = require("http-proxy");

httpProxy
    .createProxyServer({
        target: "http://localhost:4000",
        ws: true,
    })
    .listen(4100);

// space 참가
io.on("connection", async (socket) => {
    const {
        id,
        address
    } = socket.handshake.query;

    const user = await query.get_user_by_value("id", id);
    socket.join(address);
    io.sockets.in(address).emit("command", {
        type:'join',
        user: {
            id: user.rows[0].id,
            email: user.rows[0].email,
            first_name: user.rows[0].first_name,
            last_name: user.rows[0].last_name,
        },
    });
    onlineUser.push({
        user_id: id,
        address: address,
        socket_id: socket.id,
    });
    socket.on("message", (socket) => {
        const {
            id,
            address,
            message
        } = socket;
    
        io.sockets.in(address).emit("command", {
            type:'message',
            user_id: id,
            message: message,
        });
    });

    // space 나가기
    socket.on("disconnect", (reason) => {
        const idx = onlineUser.findIndex(
            (element) => element.socket_id == socket.id
        );
        io.in(socket.id).socketsLeave(address);
        io.sockets.in(address).emit("command", {
            type:'exit',
            user_id: onlineUser[idx].user_id,
        });
        onlineUser.splice(idx, 1);
    });
});

exports.editRoom = (address, space) => {
    io.sockets.in(address).emit("command", {
        type: 'edit_room',
        space: space
    });
};

exports.syncContents = (address, data) => {
    io.sockets.in(address).emit("contents", data);
};

exports.closeRoom = (address) => {
    io.socketsLeave(address);
};

exports.muteUser = (address, user_id, is_mute) => {
    io.sockets.in(address).emit("command", {
        type: 'mute',
        mute_user_id: user_id,
        is_mute: is_mute
    });
};

exports.banUser = (address, user_id) => {
    const socket_id = onlineUser.find(
        (element) => element.address == address && element.user_id == user_id
    ).socket_id;
    const idx = onlineUser.findIndex(
        (element) => element.address == address && element.user_id == user_id
    );
    io.in(socket_id).socketsLeave(address);
    io.sockets.in(address).emit("command", {
        type: 'ban',
        ban_user_id: user_id
    });
    onlineUser.splice(idx, 1);
};

exports.transferControlUser = (address, giver, receiver) => {
    io.sockets.in(address).emit("command", {
        type: 'transfer_control',
        giver: giver,
        receiver: receiver
    });
};

httpServer.listen(4000, () => {
    logger.info(`Server listening on port: 4000`);
});