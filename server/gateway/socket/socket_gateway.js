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
            const spaceID = transaction.space_id;
            const userID = transaction.sender_id;

            let data = null;
            let dbResult = null;
            let contentID = null;
            let spaceContentID = null;

            //1. state management
            switch (transaction.event) {
                case commonTypes.SPACE_JOIN:
                    //mapping user info to socket
                    socket.space_id = spaceID;
                    socket.user_id = userID;
    
                    //join space room
                    socket.join(spaceID);

                    //manage state
                    state.setUserState('ADD', spaceID, 'socket_id', {userID, value: socket.id});
                    const userInfo = await spaceProcessor.getSpaceUser(userID);
                    state.setUserState('ADD', spaceID, 'info', {userID, value: userInfo});

                    //make return data
                    const user = state.getUserState(spaceID, userID);
                    data = user;
                    break;
                case commonTypes.SPACE_EXIT:
                    //manage state
                    state.setUserState('REMOVE', spaceID, null, {userID});
                    break;
                case commonTypes.SPACE_CLOSE:
                    //manage state
                    state.setSpaceState('REMOVE', spaceID);
                    break;
                case commonTypes.CONTROL_TAKE:
                    //update DB
                    dbResult = await spaceProcessor.spaceTakeControl(spaceID, userID);

                    if (dbResult) {
                        //manage state
                        state.setSpaceState('ADD', spaceID, 'controller', userID);
                    }
                     
                    data = {target: userID};
                    break;
                case commonTypes.CHAT:
                    const { info } = state.getUserState(spaceID, userID);
                    data = {
                        ...transaction.data,
                        sender: info,
                    };
                    break;
                case commonTypes.CONTENT_OPEN:
                case commonTypes.CAM_OPEN:
                case commonTypes.SCREEN_SHARE:
                    contentID = transaction.data.content_id;
                    //update DB
                    dbResult = await spaceProcessor.contentOpen(spaceID, userID, contentID, transaction.data.option);

                    if (dbResult) {
                        //manage state
                        state.setContentState('ADD', spaceID, null, {id: dbResult.id, contentID, userID});

                        let { info } = state.getUserState(spaceID, userID);
                        const { control, markups } = state.getContentState(spaceID, contentID);

                        data = {
                            content_id: contentID,
                            ...dbResult,
                            open_by: { ...info, id: userID},
                            control,
                            markups
                        };
                    }
                    break;
                case commonTypes.CONTENT_CLOSE:
                    spaceContentID = transaction.data.space_content_id;
                    contentID = transaction.data.content_id;

                    //update DB
                    if(await spaceProcessor.contentClose(id)) {
                        //manage state
                        state.setContentState('REMOVE', spaceID, null, {space_content_id: spaceContentID, content_id: contentID});

                        data = { space_content_id: spaceContentID, content_id: contentID };
                    }
                    break;
                case commonTypes.CONTENT_ACTIVATE:
                    spaceContentID = transaction.data.space_content_id;
                    contentID = transaction.data.content_id;

                    //update DB
                    if(await spaceProcessor.contentActivate(spaceContentID)) {
                        //manage state
                        state.setSpaceState('UPDATE', spaceID, 'active_content', spaceContentID);

                        data = { space_content_id: spaceContentID, content_id: contentID };
                    }
                    break;
                case commonTypes.CONTENT_REQUEST:
                    contentID = transaction.data.content_id;

                    data = { content_id: contentID };
                    break;
                case commonTypes.MARKUP_ADD:
                    //update DB
                    if(await spaceProcessor.contentAddMarkup(transaction.data)) {
                        //manage state
                        state.setMarkupState('ADD', spaceID, null, transaction.data);

                        data = transaction.data;
                    }
                    break;
                case commonTypes.MARKUP_REMOVE:
                    //update DB
                    if(await spaceProcessor.contentRemoveMarkup(transaction.data.id)) {
                        //manage state
                        state.setMarkupState('REMOVE', spaceID, null, {id: transaction.data.id});

                        data = transaction.data;
                    }
                    break;
                case commonTypes.MARKUP_REMOVE_ALL:
                    spaceContentID = transaction.data.space_content_id;
                    
                    //update DB
                    if(await spaceProcessor.contentRemoveAllMarkup(spaceContentID)) {
                        //manage state
                        state.setMarkupState('REMOVE_ALL', spaceID, null, {space_content_id: spaceContentID});

                        data = transaction.data;    
                    }
                    break;
                case commonTypes.CONTENT_CONTROL:
                    //update DB
                    if(await spaceProcessor.contentAddControl(transaction.data)) {
                        //manage state
                        state.setControlState(spaceID, transaction.data);

                        data = transaction.data;
                    }
                    break;
                case commonTypes.NOTE_ADD:
                    //update DB
                    dbResult = await spaceProcessor.noteAdd(transaction.data);
                    if (dbResult) {
                        //manage state
                        state.setNoteState('ADD', spaceID, transaction.data);

                        let { info } = state.getUserState(spaceID, userID);
                        data = {
                            ...dbResult,
                            created_by: { ...info, id: userID}
                        }
                    }
                    break;
                case commonTypes.NOTE_UPDATE:
                    //TBD
                    break;
                case commonTypes.NOTE_REMOVE:
                    //TBD
                    break;
                case commonTypes.NOTE_REMOVE_ALL:
                    //TBD
                    break;
                case commonTypes.NOTE_THREAD_ADD:
                    //TBD
                    break;
                case commonTypes.NOTE_THREAD_UPDATE:
                    //TBD
                    break;
                case commonTypes.NOTE_THREAD_REMOVE:
                    //TBD
                    break;
                default:
                    break;
            }
            //2. propagation
            if (transaction.target_id) {
                // single user propagation
                // get target socket id
                const user = state.getUserState(transaction.space_id, transaction.target_id);

                responseRequester(
                    user.socketID,
                    transaction.space_id,
                    transaction.sender_id,
                    transaction.event,
                    data
                );
            } else {
                // multi user broadcasting
                if (transaction.isExceptSender) {
                    // send except me
                    broadcastExcludeRequester(
                        socket,
                        transaction.space_id,
                        transaction.sender_id,
                        transaction.event,
                        data
                    );
                } else {
                    // send include me
                    broadcastIncludeRequester(
                        transaction.space_id,
                        transaction.sender_id,
                        transaction.event,
                        data
                    );
                }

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
            state.setUserState('REMOVE', socket.space_id, null, {userID: socket.user_id});
        }

        socket.user_id = null;
        socket.space_id = null;
    });
});

httpServer.listen(4000, () => {
    logger.info(`Socket gateway listening on port: 4000`);
});
