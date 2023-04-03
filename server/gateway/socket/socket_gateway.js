const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const app = express();
const httpServer = createServer(app);
const io = new Server();
const logger = require("../../utils/logger")("socket_gateway.js");
const commonTypes = require("../../common_types");
const state = require("./space_state");
const spaceProcessor = require("../../processors/space_processor");
const spaceContentProcessor = require("../../processors/space_content_processor");
const { v4: uuidv4 } = require("uuid");
const userGarbageCollector = require("../../utils/user_garbage_collector")();

/* exclude requester*/
const broadcastExcludeRequester = (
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

/* include requester */
const broadcastIncludeRequester = (space_id, sender_id, event, data) => {
    io.to(space_id).emit("zinno_event", { space_id, sender_id, event, data });
};

/* resopnse */
const responseRequester = (socket_id, space_id, sender_id, event, data) => {
    io.in(socket_id).emit("zinno_event", { space_id, sender_id, event, data });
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

                data = {
                    controller: result.has_control
                        ? transaction.sender_id
                        : undefined,
                    user: { [transaction.sender_id]: result.user },
                };
            }

            if (transaction.event === commonTypes.SPACE_EXIT) {
                logger.info(
                    `user (${transaction.sender_id}) exited space : ${transaction.space_id}`
                );
            }

            if (transaction.event === commonTypes.SPACE_CLOSE) {
                logger.info(
                    `user (${transaction.sender_id}) exited space : ${transaction.space_id}`
                );
            }

            if (transaction.event === commonTypes.CONTROL_TAKE) {
                const result = await spaceProcessor.spaceTakeControl(
                    transaction.space_id,
                    transaction.sender_id
                );
                
                state.setSpaceState( transaction.space_id, 'controller', result.target.user_id);
                 
                data = {
                    target: result.target.user_id,
                };
            }

            if (transaction.event === commonTypes.CHAT) {
                const result = await spaceProcessor.spaceChat(
                    transaction.sender_id
                );
                data = {
                    ...transaction.data,
                    sender: result,
                };
            }

            if (transaction.event === commonTypes.CONTENT_OPEN) {
                const result = await spaceContentProcessor.spaceContentOpen(
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.data
                );
                data = result;
            }

            if (transaction.event === commonTypes.CAM_OPEN) {
                const result = await spaceContentProcessor.spaceCamOpen(
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.data
                );
                data = result;
            }

            if (transaction.event === commonTypes.SCREEN_SHARE) {
                const result = await spaceContentProcessor.spaceScreenShare(
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.data
                );
                data = result;
            }

            if (transaction.event === commonTypes.CONTENT_CLOSE) {
                const result = await spaceContentProcessor.spaceContentClose(
                    transaction.sender_id,
                    transaction.data
                );
                data = result;
            }

            if (transaction.event === commonTypes.CONTENT_ACTIVATE) {
                const result = await spaceContentProcessor.spaceContentActivate(
                    transaction.data
                );

                data = result;
            }

            if (transaction.event === commonTypes.CONTENT_REQUEST) {
                data = transaction.data;
            }

            if (transaction.event === commonTypes.MARKUP_ADD) {
                if (transaction.data.mode !== commonTypes.POINTING_TOOL)
                    await spaceContentProcessor.spaceContentAddMarkup(
                        transaction.data
                    );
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

            if (transaction.target_id) {
                const user = state.getUserState(transaction.space_id, transaction.target_id);

                responseRequester(
                    user.socketID,
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.event,
                    data
                );
                return;
            }

            if (transaction.isExceptSender) {
                broadcastExcludeRequester(
                    socket,
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.event,
                    data
                );
            } else {
                broadcastIncludeRequester(
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.event,
                    data
                );
            }
        } catch (e) {
            if (
                transaction.event === commonTypes.CONTENT_OPEN ||
                transaction.event === commonTypes.CAM_OPEN ||
                transaction.event === commonTypes.SCREEN_SHARE ||
                transaction.event === commonTypes.CONTENT_ACTIVATE ||
                transaction.event === commonTypes.CONTENT_CLOSE
            ) {
                let event = null;
                switch (transaction.event) {
                    case commonTypes.CONTENT_OPEN:
                        event = commonTypes.CONTENT_OPENED;
                        break;
                    case commonTypes.CAM_OPEN:
                        event = commonTypes.CAM_OPENED;
                        break;
                    case commonTypes.SCREEN_SHARE:
                        event = commonTypes.SCREEN_SHARED;
                        break;
                    case commonTypes.CONTENT_ACTIVATE:
                        event = commonTypes.CONTENT_ACTIVATED;
                        break;
                    case commonTypes.CONTENT_CLOSE:
                        event = commonTypes.CONTENT_CLOSED;
                        break;
                }

                responseRequester(
                    socket.id,
                    transaction.space_id,
                    transaction.sender_id,
                    event,
                    {
                        is_success: false,
                    }
                );
            }
        } finally {
            if (
                transaction.event === commonTypes.CONTENT_OPEN ||
                transaction.event === commonTypes.CAM_OPEN ||
                transaction.event === commonTypes.SCREEN_SHARE ||
                transaction.event === commonTypes.CONTENT_ACTIVATE ||
                transaction.event === commonTypes.CONTENT_CLOSE
            ) {
                let event = null;
                switch (transaction.event) {
                    case commonTypes.CONTENT_OPEN:
                        event = commonTypes.CONTENT_OPENED;
                        break;
                    case commonTypes.CAM_OPEN:
                        event = commonTypes.CAM_OPENED;
                        break;
                    case commonTypes.SCREEN_SHARE:
                        event = commonTypes.SCREEN_SHARED;
                        break;
                    case commonTypes.CONTENT_ACTIVATE:
                        event = commonTypes.CONTENT_ACTIVATED;
                        break;
                    case commonTypes.CONTENT_CLOSE:
                        event = commonTypes.CONTENT_CLOSED;
                        break;
                }
                responseRequester(
                    socket.id,
                    transaction.space_id,
                    transaction.sender_id,
                    event,
                    {
                        is_success: true,
                    }
                );
            }
        }
    });

    socket.on("disconnect", async (event, reason) => {
        logger.info("disconnect user:" + socket.user_id);
        let results = await spaceProcessor.spaceConnectionDisconnect(
            socket.space_id,
            socket.user_id
        );

        if (results.contents.length > 0) {
            await Promise.all(
                results.contents.map((element) => {
                    broadcastIncludeRequester(
                        socket.space_id,
                        socket.user_id,
                        commonTypes.CONTENT_CLOSE,
                        { content_id: element.space_content_id }
                    );
                })
            );
        }

        if (socket.user_id) {
            //remove user from state
            state.setUserState('REMOVE', socket.space_id, socket.user_id);
        }

        socket.user_id = null;
        socket.space_id = null;
    });
});

httpServer.listen(4000, () => {
    logger.info(`Socket gateway listening on port: 4000`);
});
