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

        if (
            transaction.event === types.CONTENT_OPEN ||
            transaction.event === types.CAM_OPEN ||
            transaction.event === types.SCREEN_SHARE
        ) {
            dispatch(updateSpaceContent({ ...transaction.data, isActivated: true }));
        }

        if (transaction.event === types.CONTENT_CLOSE) {
            dispatch(removeSpaceContent(transaction.data.content_id));
        }

        if (transaction.event === types.CONTENT_ACTIVATE) {
            const activateContent = store
                .getState()
                .space.contents.find(element => element.id === transaction.data.content_id);
            dispatch(setSpaceActivatedContent(activateContent));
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

const socketSender = (event, data, target_id) => {
    console.log(`send socket request (${Date.now()}) : ${event}`);

    socket.emit('zinno_event', {
        sender_id: sender_id,
        space_id: space_id,
        target_id,
        event,
        data,
    });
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

export const notifyOpenContent = (content_id, option) => {
    socketSender(types.CONTENT_OPEN, { content_id, option });
};

export const notifyOpenScreenShare = option => {
    socketSender(types.SCREEN_SHARE, { option });
};

export const notifyOpenCam = option => {
    socketSender(types.CAM_OPEN, { option });
};

export const notifyCloseContent = content_id => {
    socketSender(types.CONTENT_CLOSE, { content_id });
};

export const notifyActivateContent = content_id => {
    socketSender(types.CONTENT_ACTIVATE, { content_id });
};

export const notifyOpenRequestContent = (content_id, target_id) => {
    socketSender(types.CONTENT_REQUEST, { content_id }, target_id);
};

export const unsubscribeHubSocket = () => {
    if (socket) {
        socket.disconnect();
    }
};
