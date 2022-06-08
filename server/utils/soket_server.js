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
const query = require("../query");
const {
    randomString,
    randomColor
} = require("../utils/random_string");
const storage = require("../utils/storage");
const logger = require("./logger")("socket_server.js");
const getExtension = require("../utils/get_extension");

io.attach(httpServer, {
    path: "/socket.io",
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

        try {
            // 1. address에 해당하는 최신 접속정보 호출
            const space = await query.get_space_by_space_id(space_id);

            const users = await query.get_space_user(space_id);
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

            const contents = await query.get_space_contents(space_id);
            const contents_markup = await query.get_space_contents_markup(space_id);
            const contents_control = await query.get_space_contents_control(space_id);
            await Promise.all(
                contents.rows.map(async (element) => {
                    const markups = contents_markup.rows.filter(
                        (item) => item.content_id === element.id
                    ).map(element => {
                        return JSON.stringify(element)
                    });

                    const controls = contents_control.rows.filter(
                        (item) => item.content_id === element.id
                    ).map(element => {
                        return JSON.stringify(element)
                    });

                    if (element.url !== null) {
                        element.extension = getExtension(element.url);
                        element.url = await storage.convertResourceAddress(element.url);
                    }

                    if (element.thumbnail_url !== null) {
                        element.thumbnail_url = await storage.convertResourceAddress(
                            element.thumbnail_url
                        );
                    }

                    element.markups = markups;
                    element.controls = controls;
                })
            );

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
            socket.join(space.rows[0].id);

            // 3. 접속요청자 데이터 동기화(접속요청자 정보만 제외한 데이터)
            io.in(socket.id).emit("command", {
                type: "join_sync_data",
                space: {
                    ...space.rows[0],
                    users: users.rows.filter((element) => element.user_id !== user_id),
                    contents: contents.rows,
                    is_delete: is_delete,
                },
            });

            // 4. space 접속한 유저 데이터 동기화(접속자 정보만)
            io.sockets.in(space.rows[0].id).emit("command", {
                type: "join",
                user: current_user,
            });

            onlineUser.push({
                user_id: user_id,
                space_id: space_id,
                socket_id: socket.id,
                has_control: current_user.has_control ?
                    current_user.has_control : false,
            });

            //chat 이벤트 생성
            socket.on("message", (event) => {
                const {
                    user_id,
                    message
                } = event;

                io.sockets.in(space.rows[0].id).emit("message", {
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
            socket.on("content_control", async (event) => {
                const {
                    type,
                    control_data
                } = event;

                await query.update_last_use_content(control_data.content_id);
                let control = null;
                switch (type) {
                    case "add_control":
                        control = await query.insert_content_cotrol(
                            control_data.content_id,
                            control_data.mode,
                            control_data.data
                        );
                        io.sockets.in(space.rows[0].id).emit("content_control", {
                            type: type,
                            control_data: {
                                content_id: control.rows[0].space_content_id,
                                mode: control.rows[0].mode,
                                data: control.rows[0].data,
                            },
                        });
                        break;

                    case "update_control":
                        control = await query.update_content_cotrol(
                            control_data.content_id,
                            control_data.mode,
                            control_data.data
                        );
                        io.sockets.in(space.rows[0].id).emit("content_control", {
                            type: type,
                            control_data: {
                                content_id: control.rows[0].content_id,
                                mode: control.rows[0].mode,
                                data: control.rows[0].data,
                            },
                        });
                        break;
                }
            });

            //contents markup 이벤트 생성
            socket.on("content_markup", async (event) => {
                const {
                    type,
                    markup_data
                } = event;

                await query.update_last_use_content(markup_data.content_id);
                let markup = null;
                switch (type) {
                    case "add_markup":
                        markup = await query.upsert_content_markup(
                            markup_data.id,
                            markup_data.content_id,
                            markup_data.mode,
                            markup_data.attribute,
                            markup_data.data
                        );
                        break;

                    case "update_markup":
                        markup = await query.upsert_content_markup(
                            markup_data.id,
                            markup_data.content_id,
                            markup_data.mode,
                            markup_data.attribute,
                            markup_data.data
                        );
                        break;

                    case "remove_markup":
                        markup = await query.remove_content_markup(markup_data.id);
                        break;

                    case "clean_markup":
                        markup = await query.delete_content_markups(markup_data.content_id);
                        break;
                }

                io.sockets.in(space.rows[0].id).emit("content_markup", {
                    type: type,
                    markup_data: markup_data,
                });
            });

            // space 나가기
            socket.on("disconnect", async (reason) => {
                const idx = onlineUser.findIndex(
                    (element) => element.socket_id === socket.id
                );

                // 2. 나가기 시간 DB 데이터 저장
                await query.exit_user_space(
                    onlineUser[idx].space_id,
                    onlineUser[idx].user_id
                );

                const content = await query.update_last_use_content_camera(
                    onlineUser[idx].space_id,
                    onlineUser[idx].user_id
                );

                if (content.rows.length > 0) {
                    content.rows.map((element) => {
                        io.sockets.in(onlineUser[idx].space_id).emit("content_control", {
                            type: "close_content",
                            id: element.space_content_id,
                        });
                    });
                }

                io.in(socket.id).socketsLeave(onlineUser[idx].space_id);
                io.sockets.in(onlineUser[idx].space_id).emit("command", {
                    type: "exit",
                    id: onlineUser[idx].user_id,
                });
                onlineUser.splice(idx, 1);
            });
        } catch (error) {
            logger.error(`Error socket: ${error}`);
        }
    });
});

exports.editRoom = (space_id, space) => {
    io.sockets.in(space_id).emit("command", {
        type: "edit_room",
        space: space,
    });
};

exports.openContent = (space_id, space_content, user_id) => {
    io.sockets.in(space_id).emit("content_control", {
        type: "open_content",
        content: {
            ...space_content,
            user_id: user_id,
        },
    });
};

exports.requestOpenContents = (resource_id, target_user_id) => {
    io.in(
        onlineUser.filter((element) => element.user_id === target_user_id)[0]
        .socket_id
    ).emit("content_control", {
        type: "request_open_content",
        resource_id: resource_id,
    });
};

exports.activateContents = (space_id, user_id, id, markups) => {
    const user = onlineUser.find((element) => element.user_id === user_id);
    const arrStrmarkups = markups.map(element => {
        return JSON.stringify(element)
    });
    try {
        if (user.hasOwnProperty("has_control") && user.has_control) {
            io.sockets.in(space_id).emit("content_control", {
                type: "activate_content",
                id: id,
                markups: arrStrmarkups,
            });
            return;
        }
    } catch (e) {
        console.log("[ERROR] " + e.message);
    }

    io.in(user.socket_id).emit("content_control", {
        type: "activate_content",
        id: id,
        markups: markups,
    });
};

exports.closeContents = (space_id, id) => {
    io.sockets.in(space_id).emit("content_control", {
        type: "close_content",
        id: id,
    });
};

exports.closeRoom = (space_id) => {
    io.sockets.in(space_id).emit("command", {
        type: "close_space",
    });
    io.socketsLeave(space_id);
};

exports.banUser = (space_id, user_id) => {
    const socket_id = onlineUser.find(
        (element) => element.space_id == space_id && element.user_id == user_id
    ).socket_id;
    io.in(socket_id).socketsLeave(space_id);
    io.sockets.in(space_id).emit("command", {
        type: "space_ban_user",
        user_id: user_id,
    });
};

exports.takeControlUser = (space_id, giver, receiver) => {
    try {
        let giverUser = null;
        let receiverUser = null;
        if (giver) {
            giverUser = onlineUser.find(
                (element) =>
                element.user_id === giver.user_id && element.space_id === space_id
            );

            if (giverUser) {
                const giverIdx = onlineUser.findIndex(
                    (element) => element.user_id === giver.user_id
                );
                giverUser.has_control = false;
                onlineUser.splice(giverIdx, 1, giverUser);
            }
        }

        if (receiver) {
            receiverUser = onlineUser.find(
                (element) =>
                element.user_id === receiver.user_id && element.space_id === space_id
            );
            if (receiverUser) {
                const receiverIdx = onlineUser.findIndex(
                    (element) => element.user_id === receiver.user_id
                );

                receiverUser.has_control = true;

                onlineUser.splice(receiverIdx, 1, receiverUser);
            }
        }
    } catch (e) {
        console.log("[ERROR] " + e.message);
    }

    io.sockets.in(space_id).emit("content_master", {
        type: "take_control",
        target: receiver,
    });
};

exports.joinConfirm = (space_id, user_id) => {
    const user = onlineUser.find(
        (element) => element.space_id === space_id && element.user_id === user_id
    );
    if (user) {
        return true;
    }
    return false;
};

httpServer.listen(4000, () => {
    logger.info(`Socket server listening on port: 4000`);
});