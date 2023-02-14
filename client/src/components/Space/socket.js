import { io } from 'socket.io-client';
import {
    changeSpace,
    removeSpaceUser,
    addSpaceChat,
    updateSpaceUser,
    updateSpaceContent,
    removeSpaceContent,
    setContentMarkUp,
    setContentControl,
    addSpaceMemo,
} from '../../actions';
import { store } from '../../index';
import { v4 as uuid_v4 } from 'uuid';
import * as types from './type';

let socket = null;
let pingResult = [];
let tryPingTestCount = 0;
let handleJoinCheck = null;
let sender_id = '';
let pendingTransactions = {};

export const subscribeHubSocket = (
    dispatch,
    handleOpenCloseSpaceMessage,
    sampleData,
    onNotificationOpen,
    onJoinCheck,
    onClearSpace,
    currentUserID,
    setSpaceAccessErrorModal,
) => {
    handleJoinCheck = onJoinCheck;
    sender_id = currentUserID;
    socket = io.connect(``, {
        path: '/socket.io/space',
    });

    socket.on('connect', () => {
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log('zinnoHUB socket connected');
        }
    });

    socket.on('zinno_event', async transactions => {
        await Promise.all(
            transactions.map(async transaction => {
                console.log(transaction);
                if (transaction.event === types.SPACE_JOINED) {
                    if (transaction.data.is_success) {
                        const contents = transaction.data.space.contents;
                        await Promise.all(
                            contents.map(async element => {
                                element.is_follow = true;
                                return element;
                            }),
                        );
                        dispatch(
                            changeSpace({
                                ...transaction.data.space,
                                users: transaction.data.space.users.filter(
                                    element => element.user_id !== sender_id,
                                ),
                                isSpaceSocket: true,
                            }),
                        );

                        const user = transaction.data.space.users.find(
                            element => element.user_id === sender_id,
                        );
                        if (user) {
                            userSpaceJoin(transaction.transaction_id, user);
                        } else {
                            onNotificationOpen('There is no visitor information.', 'error');
                        }
                    } else {
                        setSpaceAccessErrorModal({
                            isOpen: true,
                            title: transaction.data.message,
                            description: transaction.data.message,
                        });
                    }
                }

                if (transaction.event === types.USER_SPACE_JOIN) {
                    if (transaction.data.user !== undefined) {
                        dispatch(updateSpaceUser(transaction.data.user));
                        processedUserSpaceJoin(
                            transaction.transaction_id,
                            transaction.data.user.user_id,
                        );
                    }
                }

                if (transaction.event === types.CONTENT_OPENED) {
                    if (transaction.data.is_success) {
                        onNotificationOpen(transaction.data.message, 'success');
                    } else {
                        onNotificationOpen(transaction.data.message, 'error');
                    }
                }

                if (transaction.event === types.USER_CONTENT_OPEN) {
                    dispatch(
                        updateSpaceContent({
                            ...transaction.data.content,
                            activate: true,
                            is_follow: true,
                        }),
                    );
                    processedUserContentOpen(
                        transaction.transaction_id,
                        transaction.data.content.user_id,
                    );
                }

                if (transaction.event === types.USER_CAM_OPEN) {
                    dispatch(
                        updateSpaceContent({
                            ...transaction.data.content,
                            activate: true,
                        }),
                    );
                }

                if (transaction.event === types.SCREEN_SHARED) {
                    if (transaction.data.is_success) {
                        onNotificationOpen(transaction.data.message, 'success');
                    } else {
                        onNotificationOpen(transaction.data.message, 'error');
                    }
                }

                if (transaction.event === types.USER_SCREEN_SHARE) {
                    dispatch(
                        updateSpaceContent({
                            ...transaction.data.content,
                            activate: true,
                        }),
                    );
                }

                if (transaction.event === types.USER_CONTENT_ACTIVATE) {
                    const content = transaction.data;
                    dispatch(
                        updateSpaceContent({
                            id: content.id,
                            controls: content.controls,
                            markups: content.markups,
                            activate: true,
                        }),
                    );
                }

                if (transaction.event === types.USER_CONTROL_TAKE) {
                    if (transaction.data.target !== undefined)
                        dispatch(updateSpaceUser(transaction.data.target));
                }

                if (
                    transaction.event === types.MARKUP_LINE ||
                    transaction.event === types.MARKUP_TEXT ||
                    transaction.event === types.MARKUP_LASER ||
                    transaction.event === types.POINTING_TOOL ||
                    transaction.event === types.MARKUP_REMOVE ||
                    transaction.event === types.MARKUP_REMOVE_ALL
                ) {
                    dispatch(setContentMarkUp(transaction.data.markup_data));
                }

                if (
                    transaction.event === types.ZOOM ||
                    transaction.event === types.PAN ||
                    transaction.event === types.TIMELINE_TOOL ||
                    transaction.event === types.ACK_PLAY ||
                    transaction.event === types.PLAY_TOOL ||
                    transaction.event === types.SCREEN_SHOT
                ) {
                    if (
                        transaction.sender_id === currentUserID &&
                        transaction.data.control_data.data.state === types.PLAYING_TOOL
                    )
                        return;
                    dispatch(setContentControl(transaction.data.control_data));
                }

                if (transaction.event === types.CONTENT_CLOSED) {
                    if (transaction.data.is_success) {
                        onNotificationOpen(transaction.data.message, 'success');
                    } else {
                        onNotificationOpen(transaction.data.message, 'error');
                    }
                }

                if (transaction.event === types.USER_CONTENT_CLOSE) {
                    dispatch(removeSpaceContent(transaction.data.content_id));
                }

                if (transaction.event === types.SPACE_EXITTED) {
                    if (transaction.data.is_success) {
                        onNotificationOpen(transaction.data.message, 'success');
                        onClearSpace();
                    } else {
                        onNotificationOpen(transaction.data.message, 'error');
                    }
                }

                if (transaction.event === types.USER_SPACE_EXIT) {
                    dispatch(removeSpaceUser(transaction.data.id));
                }

                if (transaction.event === types.SPACE_CLOSED) {
                    if (transaction.data.is_success) {
                        onNotificationOpen(transaction.data.message, 'success');
                        onClearSpace();
                    } else {
                        onNotificationOpen(transaction.data.message, 'error');
                    }
                }

                if (transaction.event === types.USER_SPACE_CLOSE) {
                    handleOpenCloseSpaceMessage();
                }

                if (transaction.event === types.USER_INVITED) {
                    if (transaction.data.is_success) {
                        onNotificationOpen(transaction.data.message, 'success');
                    } else {
                        onNotificationOpen(transaction.data.message, 'error');
                    }
                }

                if (transaction.event === types.USER_MEMO_ADD) {
                    const memo = transaction.data.memo_data;
                    dispatch(addSpaceMemo(memo));
                }

                if (transaction.event === types.MEMO_ADDED) {
                    if (transaction.data.is_success) {
                        onNotificationOpen(transaction.data.message, 'success');
                    } else {
                        onNotificationOpen(transaction.data.message, 'error');
                    }
                }

                if (transaction.event === types.CHAT) {
                    dispatch(addSpaceChat(transaction.data));
                }

                if (transaction.event === types.ACK_CONTENT_REQUEST) {
                    onNotificationOpen('Open request has been sent', 'success');
                }

                if (
                    transaction.event === types.PROCESSED_USER_SPACE_JOIN ||
                    transaction.event === types.PROCESSED_USER_CONTENT_OPEN
                ) {
                    const tempPendingTransaction = Object.keys(pendingTransactions).includes(
                        transaction.transaction_id,
                    )
                        ? pendingTransactions[transaction.transaction_id]
                        : [];

                    const usersLength = store.getState().spaces.space.users.length
                        ? store.getState().spaces.space.users.length
                        : 0;

                    if (usersLength <= tempPendingTransaction.length + 1) {
                        delete pendingTransactions[transaction.transaction_id];
                    } else {
                        tempPendingTransaction.push(transaction);
                        pendingTransactions[transaction.transaction_id] = tempPendingTransaction;
                    }
                }
            }),
        );
    });

    socket.on('test_ping', data => {
        let resPingTime = new Date();
        let reqPingTime = new Date(data.timestamp);
        let diffTime = resPingTime.getTime() - reqPingTime.getTime();
        pingResult.push({
            id: data.id,
            interval: diffTime,
        });

        if (tryPingTestCount === 5) {
            let totalTime = 0;
            for (let i = 0; i < pingResult.length; i++) {
                totalTime += pingResult[i].interval;
            }
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('space socket ping time: ' + totalTime / pingResult.length + 'ms');
            }
            tryPingTestCount = 0;
            pingResult = [];
        } else {
            testPingSocket(sampleData);
        }
    });

    socket.on('disconnect', () => {
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log('zinnoHUB socket disconnected');
        }

        if (store.getState().spaces.space) {
            dispatch(
                changeSpace({
                    ...store.getState().spaces.space,
                    isSpaceSocket: false,
                }),
            );
        }
    });

    socket.on('error', error => {
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log(`에러 발생: ${error}`);
        }
    });
};

export const closeContent = (space_id, content_id) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.CONTENT_CLOSE,
            data: {
                transaction_id: '',
                type: 'space_content_remove',
                space_id: space_id,
                content_id: content_id,
                id: sender_id,
            },
        },
    ]);
};

export const chatSocket = message => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.BROADCAST_SIMPLE,
            option: {},
            sender_id: sender_id,
            event: types.CHAT,
            data: {
                sender_id,
                message,
            },
        },
    ]);
};

export const sendScreenShotSocket = data => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.BROADCAST_SIMPLE,
            option: {},
            sender_id: sender_id,
            event: types.SCREEN_SHOT,
            data: {
                ...data,
            },
        },
    ]);
};

export const joinHubSocket = space_id => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.SPACE_JOIN,
            data: {
                space_id: space_id,
                user_id: sender_id,
            },
        },
    ]);
};

export const takeControl = space_id => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.CONTROL_TAKE,
            data: {
                type: 'space_control_take',
                space_id: space_id,
            },
        },
    ]);
};

export const openContent = (space_id, resource_id) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.CONTENT_OPEN,
            data: {
                type: 'content_open',
                space_id: space_id,
                resource_id: resource_id,
                option: {},
            },
        },
    ]);
};

export const openScreenShare = (space_id, sender_id, option) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.SCREEN_SHARE,
            data: {
                type: types.SCREEN_SHARE,
                space_id: space_id,
                option,
            },
        },
    ]);
};

export const openCam = (space_id, sender_id, option) => {
    const data = [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.CAM_OPEN,
            data: {
                type: types.CAM_OPEN,
                space_id: space_id,
                option,
            },
        },
    ];
    console.log(data);
    socket.emit('zinno_event', data);
};

export const activateContent = (space_id, content_id) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: 'content_activate',
            data: {
                type: 'space_content_activate',
                space_id: space_id,
                id: content_id,
            },
        },
    ]);
};

export const addMarkup = (event, markup_data) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.BROADCAST,
            option: {},
            sender_id: sender_id,
            event: event,
            data: {
                type: 'add_markup',
                markup_data,
            },
        },
    ]);
};

export const updateMarkup = (event, markup_data) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.BROADCAST,
            option: {},
            sender_id: sender_id,
            event: event,
            data: {
                type: 'update_markup',
                markup_data,
            },
        },
    ]);
};

export const removeMarkup = (event, markup_data) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.BROADCAST,
            option: {},
            sender_id: sender_id,
            event: event,
            data: {
                type: 'remove_markup',
                markup_data,
            },
        },
    ]);
};

export const clearMarkups = (event, markup_data) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.BROADCAST,
            option: {},
            sender_id: sender_id,
            event: event,
            data: {
                type: 'clean_markup',
                markup_data,
            },
        },
    ]);
};

export const addControl = (event, control_data) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.BROADCAST,
            option: {},
            sender_id: sender_id,
            event: event,
            data: {
                type: 'add_control',
                control_data,
            },
        },
    ]);
};

export const updateControl = (event, control_data) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.BROADCAST,
            option: {},
            sender_id: sender_id,
            event: event,
            data: {
                type: 'update_control',
                control_data,
            },
        },
    ]);
};

export const clear2DMarkups = (event, markup_data) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.BROADCAST,
            option: {},
            sender_id: sender_id,
            event: event,
            data: {
                type: 'clean_2d_markup',
                markup_data,
            },
        },
    ]);
};

export const send3dMarkup = (target_id, event, markup_data) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.DELIVER,
            option: { target_id: target_id },
            sender_id: sender_id,
            event: event,
            data: {
                type: '3d_markup',
                target_id: target_id,
                sender_id: sender_id,
                markup_data,
            },
        },
    ]);
};

export const sendDeliverControl = (target_id, event, type, control_data) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.DELIVER,
            option: { target_id: target_id },
            sender_id: sender_id,
            event: event,
            data: {
                type: type,
                target_id: target_id,
                control_data,
            },
        },
    ]);
};

export const exitSpace = space_id => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.SPACE_EXIT,
            data: {
                type: 'space_exit',
                space_id: space_id,
                id: sender_id,
            },
        },
    ]);
};

export const closeSpace = space_id => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.SPACE_CLOSE,
            data: {
                type: 'space_close',
                space_id: space_id,
            },
        },
    ]);
};

export const userInvite = (space_id, users) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.USER_INVITE,
            data: {
                type: 'space_invite_user',
                id: sender_id,
                users,
                space_id: space_id,
            },
        },
    ]);
};

export const addMemo = (space_id, content_id, data) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.MEMO_ADD,
            data: {
                type: 'add_memo',
                space_id: space_id,
                content_id,
                data,
            },
        },
    ]);
};

export const requestContent = (space_id, target_id, resource_id) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.DELIVER,
            option: { target_id: target_id },
            sender_id: sender_id,
            event: types.CONTENT_REQUEST,
            data: {
                type: 'space_request_content',
                space_id,
                id: sender_id,
                resource_id,
                target_user_id: target_id,
            },
        },
    ]);
};

const userSpaceJoin = (transaction_id, user) => {
    socket.emit('zinno_event', [
        {
            transaction_id: transaction_id,
            type: types.BROADCAST,
            option: {},
            sender_id: sender_id,
            event: types.USER_SPACE_JOIN,
            data: {
                type: 'join',
                user: user,
            },
        },
    ]);
};

const processedUserSpaceJoin = (transaction_id, target_id) => {
    socket.emit('zinno_event', [
        {
            transaction_id: transaction_id,
            type: types.DELIVER,
            option: { target_id: target_id },
            sender_id: sender_id,
            event: types.PROCESSED_USER_SPACE_JOIN,
            data: {},
        },
    ]);
};

const processedUserContentOpen = (transaction_id, target_id) => {
    socket.emit('zinno_event', [
        {
            transaction_id: transaction_id,
            type: types.DELIVER,
            option: { target_id: target_id },
            sender_id: sender_id,
            event: types.PROCESSED_USER_CONTENT_OPEN,
            data: {},
        },
    ]);
};

export const testPingSocket = data => {
    tryPingTestCount++;
    socket.emit('test_ping', {
        id: uuid_v4(),
        data: data,
        timestamp: new Date().getTime(),
    });
};

export const unsubscribeHubSocket = () => {
    if (socket) {
        socket.disconnect();
    }
};
