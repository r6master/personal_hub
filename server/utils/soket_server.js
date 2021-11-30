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
        space_id,
        user_id
    } = socket.handshake.query;

    // 1. room join
    socket.join(space_id);

    // 2. address에 해당하는 최신 접속정보 호출
    const space = await query.get_space_by_space_id(space_id);
    const users = await query.get_space_entry_users_by_space_id(space_id);
    const contents = await query.get_space_add_contents_by_space_id(space_id);
    const current_user = users.rows.find(element => element.user_id === user_id);

    // 3. 접속요청자 데이터 동기화(접속요청자 정보만 제외한 데이터)
    io.in(socket.id).emit("command", {
        type: 'join_sync_data',
        space: {
            ...space.rows[0],
            space_entry_users: users.rows.filter(element => element.user_id !== user_id),
            contents: contents.rows,
            is_delete: (current_user.is_company_admin && current_user.company_id == space.rows[0].company_id) ||
                current_user.is_system_admin ||
                space.rows[0].user_id == current_user.id
        },
    });


    // 2. space 접속한 유저 데이터 동기화(접속자 정보만)
    io.sockets.in(space_id).emit("command", {
        type: 'join',
        space_entry_user: current_user
    });

    onlineUser.push({
        user_id: user_id,
        space_id: space_id,
        socket_id: socket.id,
    });

    //socket chatting 이벤트 생성
    socket.on("message", (socket) => {
        const {
            user_id,
            space_id,
            message
        } = socket;

        io.sockets.in(space_id).emit("command", {
            type: 'message',
            user_id: user_id,
            message: message,
        });
    });

    // space 나가기
    socket.on("disconnect", (reason) => {
        const idx = onlineUser.findIndex(
            (element) => element.socket_id == socket.id
        );
        io.in(socket.id).socketsLeave(space_id);
        io.sockets.in(space_id).emit("command", {
            type: 'exit',
            id: onlineUser[idx].user_id,
        });
        onlineUser.splice(idx, 1);
    });
});

exports.editRoom = (space_id, space) => {
    io.sockets.in(space_id).emit("command", {
        type: 'edit_room',
        space: space
    });
};

exports.syncContents = (space_id, data) => {
    io.sockets.in(space_id).emit("contents", data);
};

exports.closeRoom = (space_id) => {
    io.socketsLeave(space_id);
};

exports.muteUser = (space_id, user_id, is_mute) => {
    io.sockets.in(space_id).emit("command", {
        type: 'mute',
        user_id: user_id,
        is_mute: is_mute
    });
};

exports.banUser = (space_id, user_id) => {
    const socket_id = onlineUser.find(
        (element) => element.space_id == space_id && element.user_id == user_id
    ).socket_id;
    const idx = onlineUser.findIndex(
        (element) => element.space_id == space_id && element.user_id == user_id
    );
    io.in(socket_id).socketsLeave(space_id);
    io.sockets.in(space_id).emit("command", {
        type: 'ban',
        user_id: user_id
    });
    onlineUser.splice(idx, 1);
};

exports.transferControlUser = (space_id, giver, receiver) => {
    io.sockets.in(space_id).emit("command", {
        type: 'transfer_control',
        giver: giver,
        receiver: receiver
    });
};

exports.sendMessage = (user_id, space_id, message) => {
    io.sockets.in(space_id).emit("command", {
        type: 'message',
        user_id: user_id,
        message: message,
    });
};

httpServer.listen(4000, () => {
    logger.info(`Socket server listening on port: 4000`);
});


