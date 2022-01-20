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
const {
    randomString,
    randomColor
} = require("../utils/random_string");
const storage = require("../utils/storage");

io.attach(httpServer, {
    pingInterval: 10000,
    pingTimeout: 10000,
    cookie: false,
});

// space 참가
io.on("connection", (socket) => {
    socket.on("space_join", async (data) => {
        const {
            space_id,
            user_id
        } = data;
        // 1. address에 해당하는 최신 접속정보 호출
        const space = await query.get_space_by_space_id(space_id);

        const users = await query.get_space_entry_users_by_space_id(space_id);
        // 1-1. convert user's profile_image url to real address || randomColor
        await Promise.all(
            users.rows.map(async (element) => {
                if (element.profile_url !== null) {
                    element.profile_url = await storage.convertResourceAddress(
                        element.profile_url
                    );
                } else {
                    element["profile_color"] = randomColor(
                        element.first_name + element.last_name
                    );
                }
            })
        );

        const contents = await query.get_space_add_contents_by_space_id(space_id);
        const current_user = users.rows.find(
            (element) => element.user_id === user_id
        );

        if (current_user === null) return;

        const is_delete =
            current_user !== undefined ?
            (current_user.is_company_admin &&
                current_user.company_id == space.rows[0].company_id) ||
            current_user.is_system_admin ||
            space.rows[0].user_id == current_user.id :
            false;

        // 2. room join
        socket.join(space.rows[0].address);

        //temp
        let tempAddress = [];
        for (n = onlineUser.length; n > 0; n--) {
            const address = randomString();
            tempAddress.push({
                id: onlineUser[n - 1].user_id,
                address: address,
                is_host: false,
            });
        }
        //end temp

        // 3. 접속요청자 데이터 동기화(접속요청자 정보만 제외한 데이터)
        io.in(socket.id).emit("command", {
            type: "join_sync_data",
            space: {
                ...space.rows[0],
                space_entry_users: users.rows.filter(
                    (element) => element.user_id !== user_id
                ),
                contents: contents.rows,
                is_delete: is_delete,
            },
        });

        // 4. space 접속한 유저 데이터 동기화(접속자 정보만)
        io.sockets.in(space.rows[0].address).emit("command", {
            type: "join",
            space_entry_user: current_user,
        });

        onlineUser.push({
            user_id: user_id,
            space_id: space_id,
            socket_id: socket.id,
            tempAddress: tempAddress,
            address: space.rows[0].address,
        });

        //temp
        if (onlineUser.length > 1) {
            onlineUser.map((element) => {
                if (element.socket_id == socket.id) return element;
                let tempAddresses = element.tempAddress;
                tempAddresses.push({
                    id: current_user.user_id,
                    address: tempAddress.find((item) => item.id === element.user_id)
                        .address,
                    is_host: true,
                });
                element.tempAddress = tempAddresses;
            });
        }
        //end temp

        if (onlineUser.length > 0) {
            onlineUser.map((element) => {
                io.in(element.socket_id).emit("command", {
                    type: "tempAddress",
                    tempAddress: element.tempAddress,
                });
            });
        }

        //chat 이벤트 생성
        socket.on("message", (event) => {
            const {
                user_id,
                message
            } = event;

            io.sockets.in(space.rows[0].address).emit("message", {
                user_id: user_id,
                message: message,
            });
        });

        //1:1 chat 이벤트 생성
        socket.on("private_message", (event) => {
            const {
                user_id,
                message
            } = event;

            io.in(
                onlineUser.find((element) => element.user_id === user_id).socket_id
            ).emit("private_message", {
                user_id: user_id,
                message: message,
            });
        });

        //contents control 이벤트 생성
        socket.on("control_content", (event) => {
            const {
                control_id,
                type,
                space_content_id,
                control_data
            } = event;

            io.sockets.in(space.rows[0].address).emit("control_content", {
                type: "create_control",
                space_content_id: space_content_id,
                control_data: control_data,
            });
        });

        //contents markup 이벤트 생성
        socket.on("markup_content", (event) => {
            const {
                control_id,
                type,
                space_content_id,
                control_data
            } = event;

            io.sockets.in(space.rows[0].address).emit("control_content", {
                type: "create_control",
                space_content_id: space_content_id,
                control_data: control_data,
            });
        });

        // space 나가기
        socket.on("disconnect", async (reason) => {
            const idx = onlineUser.findIndex(
                (element) => element.socket_id == socket.id
            );
            // 2. 나가기 시간 DB 데이터 저장
            await query.exit_user(onlineUser[idx].space_id, onlineUser[idx].user_id);

            io.in(socket.id).socketsLeave(onlineUser[idx].address);
            io.sockets.in(onlineUser[idx].address).emit("command", {
                type: "exit",
                id: onlineUser[idx].user_id,
            });

            onlineUser.forEach((element) => {
                const i = element.tempAddress.findIndex(
                    (item) => item.id == onlineUser[idx].id
                );
                element.tempAddress.splice(i, 1);
                io.in(element.socket_id).emit("command", {
                    type: "tempAddress",
                    tempAddress: element.tempAddress,
                });
            });
            onlineUser.splice(idx, 1);
        });
    });
});

exports.editRoom = (address, space) => {
    io.sockets.in(address).emit("command", {
        type: "edit_room",
        space: space,
    });
};

exports.openContents = (address, space_content) => {
    io.sockets.in(address).emit("control_content", {
        type: "open_contents",
        space_content: space_content,
    });
};

exports.closeContents = (address, space_contents_id) => {
    io.sockets.in(address).emit("control_content", {
        type: "close_content",
        space_contents_id: space_contents_id,
    });
};

exports.closeRoom = (address) => {
    io.socketsLeave(address);
};

exports.muteUser = (address, user_id, is_mute) => {
    io.sockets.in(address).emit("command", {
        type: "mute",
        user_id: user_id,
        is_mute: is_mute,
    });
};

exports.banUser = (address, user_id) => {
    const socket_id = onlineUser.find(
        (element) => element.space_id == space_id && element.user_id == user_id
    ).socket_id;
    const idx = onlineUser.findIndex(
        (element) => element.space_id == space_id && element.user_id == user_id
    );
    io.in(socket_id).socketsLeave(address);
    io.sockets.in(address).emit("command", {
        type: "ban",
        user_id: user_id,
    });
    onlineUser.splice(idx, 1);
};

exports.transferControlUser = (address, giver, receiver) => {
    io.sockets.in(address).emit("command", {
        type: "transfer_control",
        giver: giver,
        receiver: receiver,
    });
};

exports.takeControlUser = (address, giver, receiver) => {
    io.sockets.in(address).emit("command", {
        type: "take_control",
        giver: giver,
        receiver: receiver,
    });
};

httpServer.listen(4000, () => {
    logger.info(`Socket server listening on port: 4000`);
});