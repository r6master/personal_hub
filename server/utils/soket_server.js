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
            await Promise.all(
                contents.rows.map(async (element) => {
                    const markups = contents_markup.rows.filter(
                        (item) => item.space_content_id === element.id
                    );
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
            socket.join(space.rows[0].address);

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
            io.sockets.in(space.rows[0].address).emit("command", {
                type: "join",
                user: current_user,
            });

            onlineUser.push({
                user_id: user_id,
                space_id: space_id,
                socket_id: socket.id,
                address: space.rows[0].address,
                has_control: current_user.has_control
            });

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
            socket.on("control_content", async (event) => {
                const {
                    user_id,
                    content,
                    control_id,
                    type,
                    space_content_id,
                    control_data,
                } = event;

                if (type === "init_content") {
                    io.in(
                        onlineUser.find((element) => element.user_id === user_id).socket_id
                    ).emit("control_content", {
                        type: type,
                        content: content,
                    });
                } else {
                    await query.update_last_use_content(space_content_id);
                }

                let control = null;
                switch (type) {
                    case "add_control":
                        control = await query.upsert_content_cotrol(
                            null,
                            space_content_id,
                            control_data
                        );
                        io.sockets.in(space.rows[0].address).emit("control_content", {
                            type: type,
                            control_id: control.rows[0].id,
                            space_content_id: control.rows[0].space_content_id,
                            control_data: control.rows[0].data,
                        });
                        break;

                    case "update_control":
                        control = await query.upsert_content_cotrol(
                            control_id,
                            space_content_id,
                            control_data
                        );
                        io.sockets.in(space.rows[0].address).emit("control_content", {
                            type: type,
                            control_id: control.rows[0].id,
                            space_content_id: control.rows[0].space_content_id,
                            control_data: control.rows[0].data,
                        });
                        break;
                }
            });

            //contents markup 이벤트 생성
            socket.on("markup_content", async (event) => {
                const {
                    markup_id,
                    type,
                    space_content_id,
                    markup_data
                } = event;

                await query.update_last_use_content(space_content_id);
                let markup = null;
                switch (type) {
                    case "add_markup":
                        markup = await query.upsert_content_markup(
                            markup_data.markup_id,
                            space_content_id,
                            markup_data.attribute,
                            markup_data.data
                        );

                        // io.sockets.in(space.rows[0].address).emit("markup_content", {
                        //     type: type,
                        //     space_content_id: markup.rows[0].space_content_id,
                        //     markup_id: markup.rows[0].id,
                        //     markup_data: {
                        //         attribute: markup.rows[0].attribute,
                        //         data: markup.rows[0].data,
                        //     },
                        // });
                        break;

                    case "update_markup":
                        markup = await query.upsert_content_markup(
                            markup_data.markup_id,
                            space_content_id,
                            markup_data.attribute,
                            markup_data.data
                        );

                        // io.sockets.in(space.rows[0].address).emit("markup_content", {
                        //     type: type,
                        //     space_content_id: markup.rows[0].space_content_id,
                        //     markup_id: markup.rows[0].id,
                        //     markup_data: {
                        //         attribute: markup.rows[0].attribute,
                        //         data: markup.rows[0].data,
                        //     },
                        // });
                        break;

                    case "remove_markup":
                        markup = await query.remove_content_markup(markup_id);

                        // io.sockets.in(space.rows[0].address).emit("markup_content", {
                        //     type: type,
                        //     markup_id: markup.rows[0].id,
                        // });
                        break;
                    case "markup_clear":
                        markup = await query.delete_content_markups(space_content_id);

                        // io.sockets.in(space.rows[0].address).emit("markup_content", {
                        //     type: type,
                        //     markup_id: markup.rows[0].id,
                        // });
                        break;
                }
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
                    onlineUser[idx].user_id,
                );

                if (content.rows.length > 0) {
                    content.rows.map(element => {
                        io.sockets.in(onlineUser[idx].address).emit("control_content", {
                            type: "close_content",
                            id: element.space_content_id,
                        });
                    })
                }



                io.in(socket.id).socketsLeave(onlineUser[idx].address);
                io.sockets.in(onlineUser[idx].address).emit("command", {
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

exports.editRoom = (address, space) => {
    io.sockets.in(address).emit("command", {
        type: "edit_room",
        space: space,
    });
};

exports.openContents = (address, space_content, user_id) => {
    io.sockets.in(address).emit("control_content", {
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
    ).emit("control_content", {
        type: "request_open_content",
        resource_id: resource_id,
    });
};

exports.activateContents = (address, user_id, id, markups) => {
    const user = onlineUser.find((element) => element.user_id === user_id);

    if (user.has_control) {
        io.sockets.in(address).emit("control_content", {
            type: "activate_content",
            id: id,
            markups: markups
        });
    } else {
        io.in(
            user.socket_id
        ).emit("control_content", {
            type: "activate_content",
            id: id,
            markups: markups
        });
    }


};

exports.closeContents = (address, id) => {
    io.sockets.in(address).emit("control_content", {
        type: "close_content",
        id: id,
    });
};

exports.closeRoom = (address) => {
    io.sockets.in(address).emit("command", {
        type: "close_space",
    });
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
    try {
        let giverUser = null;
        let receiverUser = null;
        if (giver) {
            giverUser = onlineUser.find((element) => element.user_id === giver.user_id && element.address === address);

            if(giverUser) {
                const giverIdx = onlineUser.findIndex(
                    (element) => element.user_id === giver.user_id
                );
                if (giver.has_control) {
                    giverUser.has_control = giver.has_control;
                }
                onlineUser.splice(giverIdx, 1, giverUser);
            }
            
        }

        if (receiver) {
            receiverUser = onlineUser.find((element) => element.user_id === receiver.user_id && element.address === address);
            if(receiverUser){
                const receiverIdx = onlineUser.findIndex(
                    (element) => element.user_id === receiver.user_id
                );
    
                if (receiver.has_control) {
                    receiverUser.has_control = receiver.has_control;
                }
                onlineUser.splice(receiverIdx, 1, receiverUser);
            }
        }

        io.sockets.in(address).emit("command", {
            type: "take_control",
            giver: giver,
            receiver: receiver,
        });
    } catch (e) {
        console.log(e)
    }
};

httpServer.listen(4000, () => {
    logger.info(`Socket server listening on port: 4000`);
});