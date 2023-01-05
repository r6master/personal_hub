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
    removeSpaceRequest,
} from '../../actions';
import { store } from '../../index';
import { v4 as uuid_v4 } from 'uuid';
import { randomString } from '../../utils/randomString';
import * as types from './type';

let socket = null;
let pingResult = [];
let tryPingTestCount = 0;
let handleJoinCheck = null;

export const subscribeHubSocket = (
    dispatch,
    closeSpace,
    sampleData,
    onNotificationOpen,
    onJoinCheck,
) => {
    handleJoinCheck = onJoinCheck;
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
                switch (transaction.event) {
                    case types.SPACE_JOINED:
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
                                    isSpaceSocket: true,
                                }),
                            );
                        } else {
                            handleJoinCheck(transaction.data.is_success);
                        }
                        break;

                    case types.USER_SPACE_JOIN:
                        if (transaction.data.user !== undefined)
                            dispatch(updateSpaceUser(transaction.data.user));
                        break;

                    case types.USER_CONTENT_OPEN: {
                        dispatch(
                            updateSpaceContent({
                                ...transaction.data.content,
                                activate: true,
                                is_follow: true,
                            }),
                        );
                        break;
                    }

                    case types.USER_CAM_OPEN: {
                        dispatch(
                            updateSpaceContent({
                                ...transaction.data.content,
                                activate: true,
                                is_follow: true,
                            }),
                        );
                        break;
                    }

                    case types.USER_CONTENT_ACTIVATE: {
                        const content = transaction.data;
                        dispatch(
                            updateSpaceContent({
                                id: content.id,
                                controls: content.controls,
                                markups: content.markups,
                                activate: true,
                            }),
                        );
                        break;
                    }

                    case types.USER_CONTROL_TAKE:
                        if (transaction.data.target !== undefined)
                            dispatch(updateSpaceUser(transaction.data.target));
                        break;

                    default:
                        break;
                }
            }),
        );
    });

    socket.on('command', async data => {
        switch (data.type) {
            case 'join_sync_data':
                if (data.is_success) {
                    const contents = data.space.contents;
                    await Promise.all(
                        contents.map(async element => {
                            element.is_follow = true;
                            element.markups = await Promise.all(
                                element.markups.map(item => {
                                    return JSON.parse(item);
                                }),
                            );
                            return element;
                        }),
                    );
                    dispatch(
                        changeSpace({
                            ...data.space,
                            isSpaceSocket: true,
                        }),
                    );
                } else {
                    handleJoinCheck(data.is_success);
                }
                break;

            case 'join':
                if (data.user !== undefined) dispatch(updateSpaceUser(data.user));
                break;

            case 'close_space':
                closeSpace();
                break;

            case 'space_ban_user':
                closeSpace();
                break;

            case 'exit':
                dispatch(removeSpaceUser(data.id));
                break;
            default:
                break;
        }
    });

    socket.on('message', data => {
        dispatch(addSpaceChat(data));
    });

    socket.on('memo', data => {
        switch (data.type) {
            case 'add_memo':
                const memo = data.memo_data;
                dispatch(addSpaceMemo(memo));
                break;
            default:
                break;
        }
    });

    socket.on('private_message', data => {
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log(data);
        }
    });

    socket.on('content_master', data => {
        switch (data.type) {
            case 'take_control':
                if (data.target !== undefined) dispatch(updateSpaceUser(data.target));
                break;
            default:
                break;
        }
    });

    socket.on('content_control', async data => {
        switch (data.type) {
            case 'open_content': {
                dispatch(
                    updateSpaceContent({
                        ...data.content,
                        activate: true,
                        is_follow: true,
                    }),
                );
                break;
            }

            case 'activate_content': {
                const content = data;
                content.markups = await Promise.all(
                    content.markups.map(element => {
                        return JSON.parse(element);
                    }),
                );
                content.controls = await Promise.all(
                    content.controls.map(element => {
                        return JSON.parse(element);
                    }),
                );

                dispatch(
                    updateSpaceContent({
                        id: content.id,
                        controls: content.controls,
                        markups: content.markups,
                        activate: true,
                    }),
                );
                break;
            }
            case 'close_content':
                dispatch(removeSpaceContent(data.id));
                break;

            case 'add_control':
                dispatch(setContentControl(data.control_data));
                break;

            case 'update_control':
                dispatch(setContentControl(data.control_data));
                break;
            default:
                break;
        }
    });

    socket.on('content_markup', data => {
        dispatch(setContentMarkUp(data.markup_data));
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

    socket.on('response', data => {
        if (data.is_success) {
            onNotificationOpen(data.message, 'success');
        } else {
            onNotificationOpen(data.message, 'error');
        }
        dispatch(removeSpaceRequest(data.transaction_id));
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

export const chatSocket = (message, user_id) => {
    socket.emit('message', {
        message: message,
        user_id: user_id,
    });
};

export const joinHubSocket = (space_id, user_id) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: user_id,
            event: types.SPACE_JOIN,
            data: {
                space_id: space_id,
                user_id: user_id,
            },
        },
    ]);
};

export const takeControl = (space_id, sender_id) => {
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

export const openContent = (space_id, resource_id, sender_id) => {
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

export const openARCam = space_id => {
    socket.emit('request', {
        type: 'ar_cam_open',
        transaction_id: randomString(),
        space_id: space_id,
        option: {},
    });
};

export const activateContent = (space_id, content_id, sender_id) => {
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

export const addMarkup = markup_data => {
    socket.emit('content_markup', {
        type: 'add_markup',
        markup_data,
    });
};

export const updateMarkup = markup_data => {
    socket.emit('content_markup', {
        type: 'update_markup',
        markup_data,
    });
};

export const removeMarkup = markup_data => {
    socket.emit('content_markup', {
        type: 'remove_markup',
        markup_data,
    });
};

export const clearMarkups = markup_data => {
    socket.emit('content_markup', {
        type: 'clean_markup',
        markup_data,
    });
};

export const clear2DMarkups = markup_data => {
    socket.emit('content_markup', {
        type: 'clean_2d_markup',
        markup_data,
    });
};

export const addControl = control_data => {
    socket.emit('content_control', {
        type: 'add_control',
        control_data,
    });
};

export const updateControl = control_data => {
    socket.emit('content_control', {
        type: 'update_control',
        control_data,
    });
};

export const sendVolatileMarkup = markup_data => {
    socket.emit('content_markup', {
        type: 'volatile_markup',
        markup_data,
    });
};

export const send3dMarkup = (target_id, sender_id, markup_data) => {
    socket.emit('content_markup', {
        type: '3d_markup',
        target_id: target_id,
        sender_id: sender_id,
        markup_data,
    });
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
