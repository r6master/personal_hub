import { io } from 'socket.io-client';
import { store } from '../../index';
import { v4 as uuid_v4 } from 'uuid';
import {
    setSpace,
    updateSpaceUser,
    setSpaceController,
    removeSpaceUser,
    updateSpaceContent,
    removeSpaceContent,
    setSpaceActivatedContent,
    setSpaceContentControlZoom,
    setSpaceContentControlPan,
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    cleanSpaceContentMarkup,
    setSpaceContentMarkupLaser,
    setSpaceContentControlIsPlay,
    setSpaceContentControlTimeline,
    updateSpaceNote,
} from '../../actions';
import * as types from './type';

let socket = null;
let pingResult = [];
let tryPingTestCount = 0;
let handleJoinCheck = null;
let sender_id = '';
let space_id = '';
let pendingTransactions = {};

export const subscribeHubSocket = (
    dispatch,
    spaceId,
    currentUserId,
    handleOpenCloseSpaceMessage,
    isAccess,
    onSetChatData,
) => {
    sender_id = currentUserId;
    space_id = spaceId;
    socket = io.connect(``, {
        path: '/socket.io/space',
    });

    socket.on('connect', () => {
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log('zinnoHUB socket connected');
            if (!isAccess) {
                socketSender(types.SPACE_CLOSE);
                socket.disconnect();
                return;
            }
            notifyJoinSpace(spaceId);
        }
    });

    socket.on('zinno_event', async transaction => {
        if (transaction.event === types.SPACE_JOIN) {
            if (transaction.data.controller) {
                dispatch(setSpaceController(transaction.data.controller));
            }
            dispatch(updateSpaceUser(transaction.data.user));
        }

        if (transaction.event === types.SPACE_EXIT) {
            dispatch(removeSpaceUser(transaction.sender_id));
        }

        if (transaction.event === types.SPACE_CLOSE) {
            handleOpenCloseSpaceMessage();
        }

        if (transaction.event === types.CONTROL_TAKE) {
            if (transaction.data.target !== undefined) {
                dispatch(setSpaceController(transaction.data.target));
            }
        }

        if (transaction.event === types.CHAT) {
            onSetChatData(transaction.data);
        }
    });

    socket.on('disconnect', () => {
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log('zinnoHUB socket disconnected');
        }

        if (store.getState().space) {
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

export const chatSocket = (message, sender) => {
    const { first_name, last_name, profile_url } = sender;
    const transaction_id = uuid_v4();
    socket.emit('zinno_event', [
        {
            transaction_id,
            type: types.BROADCAST_SIMPLE,
            option: {},
            sender_id: sender_id,
            event: types.CHAT,
            data: {
                id: transaction_id,
                sender_id,
                message,
                sender: { first_name, last_name, profile_url },
            },
        },
    ]);
};

const joinHubSocket = (spaceID, currentUserID) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: currentUserID,
            event: types.SPACE_JOIN,
            data: {
                space_id: spaceID,
                user_id: currentUserID,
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

export const addNote = note => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: sender_id,
            event: types.NOTE_ADD,
            data: note,
        },
    ]);
};

const socketSender = (event, data, target) => {
    console.log(`send socket request (${Date.now()}) : ${event}`);

    socket.emit('zinno_event', { sender_id: sender_id, space_id: space_id, target, event, data });
};

const notifyJoinSpace = () => {
    socketSender(types.SPACE_JOIN);
};

export const nofityExitSpace = () => {
    socketSender(types.SPACE_EXIT);
};

export const nofityCloseSpace = () => {
    socketSender(types.SPACE_CLOSE);
};

export const nofityTakeControl = () => {
    socketSender(types.CONTROL_TAKE);
};

export const notifySendChat = (message, time) => {
    socketSender(types.CHAT, { message, time });
};

export const unsubscribeHubSocket = () => {
    if (socket) {
        socket.disconnect();
    }
};
