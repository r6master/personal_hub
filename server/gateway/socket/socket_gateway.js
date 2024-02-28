const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const app = express();
const httpServer = createServer(app);
const io = new Server();
const logger = require("../../utils/logger")("socket_gateway.js");
const clientLogger = require("../../utils/clientLogger")("socket_gateway.js");
const commonTypes = require("../../common_types");
const state = require("./space_state");
const spaceProcessor = require("../../processors/space_processor");
const spaceContentProcessor = require("../../processors/space_content_processor");
const apiFilter = require("../../utils/api_filter");
const { v4 } = require("uuid");

/* export include requester */
const broadcastSocketIncludeSender = (space_id, sender_id, event, data) => {
    io.in(space_id).emit("zinno_event", { space_id, sender_id, event, data });
};

/* exclude requester*/
const broadcastSocketExcludeSender = (
    socket,
    space_id,
    sender_id,
    event,
    data
) => {
    socket
        .to(space_id)
        .emit("zinno_event", { space_id, sender_id, event, data });
};

const respondSocketToSender = (socket_id, space_id, sender_id, event, data) => {
    //send a message to a specific socket
    io.to(socket_id).emit("zinno_event", { space_id, sender_id, event, data });
};

const sendSocketToRedundantUser = (space_id, user_id)=> {
    const userInfo = state.getUserState(space_id, user_id);
    if(userInfo && userInfo.socket_id) {
        respondSocketToSender(userInfo.socket_id, space_id, user_id, commonTypes.ACCOUNT_REDUNDANCY, null);
    }
}

const transactionLogger = (transaction) => {
    if (transaction.event === 'pointer' || transaction.event === 'content_navigation') return;

    let sender = "unknown";
    let event = "unknown";
    let spaceID = "unknown";
    if (transaction.sender_id) {
        sender = transaction.sender_id;
    }

    if (transaction.event) {
        event = transaction.event;
    }

    if (transaction.space_id) {
        spaceID = transaction.space_id;
    }

    logger.info(
        `space(${spaceID}): user(${sender}) request for ${transaction.event}`
    );
};

io.attach(httpServer, {
    path: "/socket.io",
    pingInterval: 10000,
    pingTimeout: 1000 * 60 * 60,
    cookie: false,
});

// space 참가
io.on("connection", async (socket) => {
    socket.on("zinno_event", async (transaction) => {
        try {
            let data = null;
            transactionLogger(transaction);

            if (transaction.event === commonTypes.SPACE_JOIN) {
                let result = await spaceProcessor.spaceJoin(
                    transaction.space_id,
                    transaction.sender_id
                );

                socket.space_id = transaction.space_id;
                socket.user_id = transaction.sender_id;

                socket.join(transaction.space_id);
                state.setUserState(
                    "ADD",
                    transaction.space_id,
                    transaction.sender_id,
                    "socket_id",
                    socket.id
                );

                const is_streaming_available = state.checkStreamingAvailablity(
                    transaction.space_id
                );

                data = {
                    controller: result.has_control
                        ? transaction.sender_id
                        : undefined,
                    user: { [transaction.sender_id]: result.user },
                    is_streaming_available,
                };
            }

            if (transaction.event === commonTypes.SPACE_EXIT) {
                socket.leave(transaction.space_id);
                if (socket.user_id) {
                    //remove user from state
                    state.setUserState(
                        "REMOVE",
                        socket.space_id,
                        socket.user_id
                    );
                }

                const is_streaming_available = state.checkStreamingAvailablity(
                    transaction.space_id
                );
                data = { is_streaming_available };
                logger.info(
                    `user (${transaction.sender_id}) exited space : ${transaction.space_id}`
                );
            }

            if (transaction.event === commonTypes.SPACE_CLOSE) {
                socket.leave(transaction.space_id);
                if (socket.user_id) {
                    //remove user from state
                    state.setUserState(
                        "REMOVE",
                        socket.space_id,
                        socket.user_id
                    );
                }

                const is_streaming_available = state.checkStreamingAvailablity(
                    transaction.space_id
                );
                data = { is_streaming_available };
                logger.info(
                    `user (${transaction.sender_id}) exited space : ${transaction.space_id}`
                );
            }

            if (transaction.event === commonTypes.CONTROL_TAKE) {
                const result = await spaceProcessor.spaceTakeControl(
                    transaction.space_id,
                    transaction.sender_id
                );

                state.setSpaceState(
                    transaction.space_id,
                    "controller",
                    result.controller
                );

                data = {
                    controller: result.controller,
                };
            }

            if (transaction.event === commonTypes.CHAT) {
                const sender = await spaceProcessor.getUserInfo('id', transaction.sender_id);
                
                data = {
                    ...transaction.data,
                    id: v4(),
                    // id: !transaction.data ?? v4(),
                    sender,
                };
            }

            if (transaction.event === commonTypes.CONTENT_OPEN) {
                // contents_open이 아니면 spaceContentProcessor.spaceContentOpen에서window_info 업데이트하지 않음
                const isContentsOpen = false;

                const result = await spaceContentProcessor.spaceContentOpen(
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.data,
                    isContentsOpen
                );
                let target_window = apiFilter.validateDefaultValueFilter(
                    transaction.data.target_window,
                    null
                );
                data = { target_window: target_window, ...result };
            }

            if (transaction.event === commonTypes.CONTENTS_OPEN) {
                let contents = [];
                const lastContentIndex = transaction.data.contents.length - 1;
                for (let i = 0; i < transaction.data.contents.length; i++) {
                    // contents의 마지막 content인지 확인. true면 spaceContentProcessor.spaceContentOpen에서 window_info 업데이트
                    const isLastContent = lastContentIndex === i ? true : false;

                    const targetContent = transaction.data.contents[i];
                    const data = {
                        content_id: targetContent.content_id,
                        option: targetContent.option,
                        target_window: transaction.data.target_window,
                    };
                    const result = await spaceContentProcessor.spaceContentOpen(
                        transaction.space_id,
                        transaction.sender_id,
                        data,
                        isLastContent
                    );

                    contents.push(result);
                }

                let target_window = apiFilter.validateDefaultValueFilter(
                    transaction.data.target_window,
                    null
                );
                data = { target_window: target_window, contents };
            }

            if (transaction.event === commonTypes.CAM_OPEN) {
                const result = await spaceContentProcessor.spaceCamOpen(
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.data
                );
                let target_window = apiFilter.validateDefaultValueFilter(
                    transaction.data.target_window,
                    null
                );
                data = { target_window: target_window, ...result };
            }

            if (transaction.event === commonTypes.AR_ON_OFF) {
                const result = await spaceContentProcessor.spaceCamArOnOff(
                    transaction.data
                );
                data = { ...result };
            }

            if (transaction.event === commonTypes.AR_SHOW_HIDE) {
                const result = await spaceContentProcessor.spaceCamArShowHide(
                    transaction.data
                );
                data = { ...result };
            }

            if (transaction.event === commonTypes.SCREEN_SHARE) {
                const result = await spaceContentProcessor.spaceScreenShare(
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.data
                );
                let target_window = apiFilter.validateDefaultValueFilter(
                    transaction.data.target_window,
                    null
                );
                data = { target_window: target_window, ...result };
            }

            if (transaction.event === commonTypes.CONTENT_CLOSE) {
                const result = await spaceContentProcessor.spaceContentClose(
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.data
                );
                let target_window = apiFilter.validateDefaultValueFilter(
                    transaction.data.target_window,
                    null
                );
                data = { target_window: target_window, ...result };
            }

            if (transaction.event === commonTypes.CONTENT_ACTIVATE) {
                const result = await spaceContentProcessor.spaceContentActivate(
                    transaction.space_id,
                    transaction.data
                );

                let target_window = apiFilter.validateDefaultValueFilter(
                    transaction.data.target_window,
                    null
                );
                data = { target_window: target_window, ...result };
            }

            if (transaction.event === commonTypes.CONTENT_REQUEST) {
                data = transaction.data;
            }

            if (transaction.event === commonTypes.MARKUP_ADD) {
                if (transaction.data.type !== commonTypes.POINTING_TOOL)
                    await spaceContentProcessor.spaceContentAddMarkup(
                        transaction.data
                    );
                data = transaction.data;
            }

            if (transaction.event === commonTypes.POINTER) {
                data = transaction.data;
            }

            if (transaction.event === commonTypes.MARKUP_REMOVE) {
                await spaceContentProcessor.spaceContentRemove(
                    transaction.data
                );
                data = transaction.data;
            }

            if (transaction.event === commonTypes.MARKUP_REMOVE_ALL) {
                await spaceContentProcessor.spaceContentRemoveAllMarkup(
                    transaction.data
                );
                data = transaction.data;
            }

            if (transaction.event === commonTypes.CONTENT_NAVIGATION) {
                await spaceContentProcessor.spaceContentAddControl(
                    transaction.data
                );
                data = transaction.data;
            }

            if (transaction.event === commonTypes.NOTE_ADD) {
                const result = await spaceContentProcessor.spaceNoteAdd(
                    transaction.data
                );

                data = result;
            }

            if (transaction.event === commonTypes.NOTE_ADD_V2) {
                const result = await spaceContentProcessor.spaceNoteAddV2(
                    transaction.data,
                    transaction.sender_id
                );

                data = result;
            }

            if (transaction.event === commonTypes.NOTE_EDIT) {
                const result = await spaceContentProcessor.spaceNoteEdit(
                    transaction.data,
                    transaction.sender_id
                );

                data = result;
            }

            if (transaction.event === commonTypes.NOTE_DELETE) {
                const result = await spaceContentProcessor.spaceNoteDelete(
                    transaction.data
                );

                data = result;
            }

            if (transaction.event === commonTypes.NOTE_THREAD_ADD) {
                const result = await spaceContentProcessor.spaceNoteThreadAdd(
                    transaction.data
                );

                data = result;
            }

            if (transaction.event === commonTypes.AGORA_JOIN) {
                logger.info(
                    `user(${transaction.sender_id})'s agora uid : ${
                        transaction.data[transaction.sender_id].uid
                    }`
                );
                state.setUserState(
                    "ADD",
                    transaction.space_id,
                    transaction.sender_id,
                    "agora_uid",
                    transaction.data[transaction.sender_id].uid
                );
                const users = state.getAgoraUserList(transaction.space_id);
                const user = state.getUserState(
                    transaction.space_id,
                    transaction.sender_id
                );

                data = transaction.data;

                respondSocketToSender(
                    user.socket_id,
                    transaction.space_id,
                    transaction.sender_id,
                    commonTypes.AGORA_JOINED,
                    users
                );
            }

            if (transaction.event === commonTypes.AGORA_LEFT) {
                state.setUserState(
                    "REMOVE",
                    transaction.space_id,
                    transaction.sender_id,
                    "agora_uid"
                );

                data = transaction.data;
            }

            if (transaction.event === commonTypes.WINDOW_ADD) {
                spaceProcessor.addSpaceWindowInfo(
                    transaction.space_id,
                    transaction.data
                );
                data = transaction.data;
            }

            if (transaction.event === commonTypes.WINDOW_RESIZE) {
                spaceProcessor.resizeSpaceWindowInfo(
                    transaction.space_id,
                    transaction.data
                );
                data = transaction.data;
            }

            if (transaction.event === commonTypes.WINDOW_ACTIVATE) {
                spaceProcessor.activateSpaceWindowInfo(
                    transaction.space_id,
                    transaction.data
                );
                data = transaction.data;
            }

            if (transaction.event === commonTypes.WINDOW_SWAP) {
                spaceProcessor.swapSpaceWindowInfo(
                    transaction.space_id,
                    transaction.data
                );
                data = transaction.data;
            }

            if (transaction.event === commonTypes.WINDOW_REMOVE) {
                spaceProcessor.removeSpaceWindowInfo(
                    transaction.space_id,
                    transaction.data
                );
                data = transaction.data;
            }

            if (transaction.target_id) {
                const user = state.getUserState(
                    transaction.space_id,
                    transaction.target_id
                );

                respondSocketToSender(
                    user.socket_id,
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.event,
                    data
                );
                return;
            }

            if (transaction.isExceptSender) {
                broadcastSocketExcludeSender(
                    socket,
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.event,
                    data
                );
            } else {
                broadcastSocketIncludeSender(
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.event,
                    data
                );
            }
        } catch (e) {
            logger.error(e.message);
        }
    });

    socket.on("disconnect", async (event, reason) => {
        logger.info("disconnect user:" + socket.user_id);
        let results = await spaceProcessor.spaceConnectionDisconnect(
            socket.space_id,
            socket.user_id
        );

        if (results?.contents?.length > 0 && results.isCam) {
            await Promise.all(
                results.contents.map((element) => {
                    broadcastSocketIncludeSender(
                        socket.space_id,
                        socket.user_id,
                        commonTypes.CONTENT_CLOSE,
                        {
                            space_content_id: element.space_content_id,
                            target_window: results.target_window,
                        }
                    );
                })
            );
        }

        if (socket.user_id) {
            //remove user from state
            state.setUserState("REMOVE", socket.space_id, socket.user_id);
        }
        if (socket.space_id) {
            socket.leave(socket.space_id);
        }
        socket.user_id = null;
        socket.space_id = null;
    });

    socket.on("zinno_client_log", async (log) => {
        try {
            clientLogger.debug(
                `${log.space_id} by ${log.sender_id}> ${log.message}`
            );
        } catch (error) {
            clientLogger.error(error.message);
        }
    });
});

httpServer.listen(4000, () => {
    logger.info(`Socket gateway listening on port: 4000`);
});


module.exports = {
    broadcastSocketIncludeSender,
    sendSocketToRedundantUser
}