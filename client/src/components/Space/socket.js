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
let pendingTransactions = {};
let sampleData = '';
for (let i = 0; i < 10000; i++) {
    sampleData += 'a';
}

export const subscribeHubSocket = (
    dispatch,
    handleOpenCloseSpaceMessage,
    onNotificationOpen,
    onJoinCheck,
    onClearSpace,
    spaceID,
    currentUserID,
    setSpaceAccessErrorModal,
    setChatData,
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
        joinHubSocket(spaceID, currentUserID);
    });

    socket.on('zinno_event', async transactions => {
        await Promise.all(
            transactions.map(async transaction => {
                if (transaction.event === types.SPACE_JOINED) {
                    if (transaction.data.is_success) {
                        const data = transaction.data.space;
                        let space = store.getState().space;
                        const host = data.users.find(element => element.is_owner);

                        space = {
                            ...space,
                            info: {
                                ...space.info,
                                id: data.id,
                                title: data.title,
                                description: data.description,
                                host: host && host.user_id,
                                privacyLevel: data.privacy_level,
                                companyId: data.company_id,
                            },
                        };

                        const controller = data.users.find(element => element.has_control);

                        let attendees = {};

                        for (let user of data.users) {
                            attendees[user.user_id] = {
                                info: {
                                    firstName: user.first_name,
                                    lastName: user.last_name,
                                    email: user.email,
                                    profileUrl: user.profile_url,
                                },
                                status: {
                                    networkStream: null,
                                    speaking: null,
                                    mute: false,
                                    videoTrack: null,
                                    audioTrack: null,
                                },
                            };
                        }

                        space = {
                            ...space,
                            users: {
                                ...space.users,
                                controller: controller && controller.user_id,
                                attendees: attendees,
                            },
                        };

                        let contents = [];
                        for (let content of data.contents) {
                            const zoom = content.controls.find(
                                element => element.mode === types.ZOOM_TOOL,
                            );
                            const pan = content.controls.find(
                                element => element.mode === types.PAN_TOOL,
                            );

                            let subContents = [];
                            if (
                                content.data &&
                                Object.keys(content.data).includes('sub-resources')
                            ) {
                                subContents = content.data['sub-resources'];
                            }

                            if (content.data && Object.keys(content.data).includes('chapters')) {
                                subContents = content.data.chapters;
                            }

                            contents.push({
                                id: content.id,
                                info: {
                                    type: content.type,
                                    title: content.title,
                                    description: content.description,
                                    url: content.url,
                                    thumbnailUrl: content.thumbnail_url,
                                },
                                openBy: {
                                    id: content.user_id,
                                    name: `${content.first_name} ${content.last_name}`,
                                },
                                subContents: subContents,
                                isActivated: false,
                                control: {
                                    page: pan && pan.data.page ? pan.data.page : 1,
                                    pan:
                                        pan && pan.data.point_ratio
                                            ? pan.data.point_ratio
                                            : {
                                                  x: 0.5,
                                                  y: 0,
                                              },
                                    zoom: zoom && zoom.data.ratio * 100,
                                },
                                markups: content.markups,
                            });
                        }

                        space = {
                            ...space,
                            contents: contents,
                        };

                        let notes = [];
                        for (let note of data.notes) {
                            notes.push({
                                description: note.description,
                                id: note.id,
                                timeCreated: note.time_created,
                                title: note.title,
                                url: note.url,
                                type: note.type,
                                openBy: {
                                    id: note.creator_id,
                                    name: `${note.first_name} ${note.last_name}`,
                                    profileUrl: note.profile_url,
                                },
                            });
                        }

                        space = {
                            ...space,
                            notes: notes,
                        };

                        dispatch(setSpace(space));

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

                if (transaction.event === types.AGORA_UID) {
                    console.log(`received agora uid mapping : ${JSON.stringify(transaction.data)}`);
                }

                if (transaction.event === types.USER_SPACE_JOIN) {
                    let space = store.getState().space;
                    const data = transaction.data.user;

                    //for agora uid test
                    agoraUidSocket(spaceID, currentUserID, 1234567890);

                    if (data.is_owner) {
                        space = {
                            ...space,
                            info: {
                                ...space.info,
                                host: data.user_id,
                            },
                        };
                        dispatch(setSpace(space));
                    }

                    if (data.has_control) {
                        dispatch(setSpaceController(data.user_id));
                    }

                    let user = {
                        [data.user_id]: {
                            info: {
                                firstName: data.first_name,
                                lastName: data.last_name,
                                email: data.email,
                                profileUrl: data.profile_url,
                            },
                            status: {
                                networkWebrtc: null,
                                speaking: null,
                                mute: false,
                                videoTrack: null,
                                audioTrack: null,
                            },
                        },
                    };

                    if (data.user_id === currentUserID) {
                        user[data.user_id] = {
                            ...user[data.user_id],
                            status: {
                                ...user[data.user_id].status,
                                networkSpace: 'connected',
                            },
                        };
                    }

                    dispatch(updateSpaceUser(user));
                }

                if (transaction.event === types.CONTENT_OPENED) {
                    if (transaction.data.is_success) {
                        onNotificationOpen(transaction.data.message, 'success');
                    } else {
                        onNotificationOpen(transaction.data.message, 'error');
                    }
                }

                if (transaction.event === types.USER_CONTENT_OPEN) {
                    const zoom =
                        transaction.data.content.controls &&
                        transaction.data.content.controls.find(
                            element => element.mode === types.ZOOM_TOOL,
                        );
                    const pan =
                        transaction.data.content.controls &&
                        transaction.data.content.controls.find(
                            element => element.mode === types.PAN_TOOL,
                        );

                    let subContents = [];
                    if (
                        transaction.data.content.data &&
                        Object.keys(transaction.data.content.data).includes('sub-resources')
                    ) {
                        subContents = transaction.data.content.data['sub-resources'];
                    }

                    if (
                        transaction.data.content.data &&
                        Object.keys(transaction.data.content.data).includes('chapters')
                    ) {
                        subContents = transaction.data.content.data.chapters;
                    }

                    let content = {
                        id: transaction.data.content.id,
                        info: {
                            type: transaction.data.content.type,
                            title: transaction.data.content.title,
                            description: transaction.data.content.description,
                            url: transaction.data.content.url,
                            thumbnailUrl: transaction.data.content.thumbnail_url,
                        },
                        openBy: {
                            id: transaction.data.content.user_id,
                            name: `${transaction.data.content.first_name} ${transaction.data.content.last_name}`,
                        },
                        subContents: subContents,
                        isActivated: true,
                        control: {
                            page: pan && pan.data.page ? pan.data.page : 1,
                            pan:
                                pan && pan.data.point_ratio
                                    ? pan.data.point_ratio
                                    : {
                                          x: 0.5,
                                          y: 0,
                                      },
                            zoom: zoom && zoom.data.ratio * 100,
                        },
                        markups: transaction.data.markups,
                    };
                    dispatch(setSpaceActivatedContent(content));
                    dispatch(updateSpaceContent(content));
                }

                if (transaction.event === types.USER_CAM_OPEN) {
                    const zoom =
                        transaction.data.content.controls &&
                        transaction.data.content.controls.find(
                            element => element.mode === types.ZOOM_TOOL,
                        );
                    const pan =
                        transaction.data.content.controls &&
                        transaction.data.content.controls.find(
                            element => element.mode === types.PAN_TOOL,
                        );
                    let content = {
                        id: transaction.data.content.id,
                        info: {
                            type: transaction.data.content.type,
                            title: transaction.data.content.title,
                            description: transaction.data.content.description,
                            url: transaction.data.content.url,
                            thumbnailUrl: transaction.data.content.thumbnail_url,
                        },
                        openBy: {
                            id: transaction.data.content.user_id,
                            name: `${transaction.data.content.first_name} ${transaction.data.content.last_name}`,
                        },
                        isActivated: true,
                        option: transaction.data.content.option,
                        control: {
                            page: pan && pan.data.page ? pan.data.page : 1,
                            pan:
                                pan && pan.data.point_ratio
                                    ? pan.data.point_ratio
                                    : {
                                          x: 0.5,
                                          y: 0,
                                      },
                            zoom: zoom && zoom.data.ratio * 100,
                        },
                        markups: transaction.data.markups,
                    };
                    dispatch(setSpaceActivatedContent(content));
                    dispatch(updateSpaceContent(content));
                }

                if (transaction.event === types.SCREEN_SHARED) {
                    if (transaction.data.is_success) {
                        onNotificationOpen(transaction.data.message, 'success');
                    } else {
                        onNotificationOpen(transaction.data.message, 'error');
                    }
                }

                if (transaction.event === types.USER_SCREEN_SHARE) {
                    const zoom =
                        transaction.data.content.controls &&
                        transaction.data.content.controls.find(
                            element => element.mode === types.ZOOM_TOOL,
                        );
                    const pan =
                        transaction.data.content.controls &&
                        transaction.data.content.controls.find(
                            element => element.mode === types.PAN_TOOL,
                        );
                    let content = {
                        id: transaction.data.content.id,
                        info: {
                            type: transaction.data.content.type,
                            title: transaction.data.content.title,
                            description: transaction.data.content.description,
                            url: transaction.data.content.url,
                            thumbnailUrl: transaction.data.content.thumbnail_url,
                        },
                        openBy: {
                            id: transaction.data.content.user_id,
                            name: `${transaction.data.content.first_name} ${transaction.data.content.last_name}`,
                        },
                        isActivated: true,
                        option: transaction.data.content.option,
                        control: {
                            page: pan && pan.data.page ? pan.data.page : 1,
                            pan:
                                pan && pan.data.point_ratio
                                    ? pan.data.point_ratio
                                    : {
                                          x: 0.5,
                                          y: 0,
                                      },
                            zoom: zoom && zoom.data.ratio * 100,
                        },
                        markups: transaction.data.markups,
                    };
                    dispatch(setSpaceActivatedContent(content));
                    dispatch(updateSpaceContent(content));
                }

                if (transaction.event === types.USER_CONTENT_ACTIVATE) {
                    const data = transaction.data;

                    const activateContent = store
                        .getState()
                        .space.contents.find(element => element.id === data.id);

                    const zoom =
                        data.controls &&
                        data.controls.find(element => element.mode === types.ZOOM_TOOL);
                    const pan =
                        data.controls &&
                        data.controls.find(element => element.mode === types.PAN_TOOL);
                    let content = {
                        ...activateContent,
                        id: data.id,
                        control: {
                            page: pan && pan.data.page ? pan.data.page : 1,
                            pan:
                                pan && pan.data.point_ratio
                                    ? pan.data.point_ratio
                                    : {
                                          x: 0.5,
                                          y: 0,
                                      },
                            zoom: zoom && zoom.data.ratio * 100,
                        },
                        markups: data.markups,
                    };
                    dispatch(setSpaceActivatedContent(content));
                }

                if (transaction.event === types.USER_CONTROL_TAKE) {
                    if (transaction.data.target !== undefined) {
                        dispatch(setSpaceController(transaction.data.target.user_id));
                    }
                }

                if (
                    transaction.event === types.MARKUP_LINE ||
                    transaction.event === types.MARKUP_TEXT ||
                    transaction.event === types.MARKUP_LASER
                ) {
                    dispatch(updateSpaceContentMarkup(transaction.data.markup_data));
                }

                if (transaction.event === types.MARKUP_REMOVE) {
                    dispatch(removeSpaceContentMarkup(transaction.data.markup_data));
                }

                if (transaction.event === types.MARKUP_REMOVE_ALL) {
                    dispatch(cleanSpaceContentMarkup(transaction.data.markup_data.content_id));
                }

                if (transaction.event === types.POINTING_TOOL) {
                    dispatch(
                        setSpaceContentMarkupLaser({
                            content_id: transaction.data.markup_data.content_id,
                            page: transaction.data.markup_data.page,
                            data: transaction.data.markup_data.data,
                        }),
                    );
                }

                if (transaction.event === types.ZOOM) {
                    const data = transaction.data.control_data;
                    dispatch(setSpaceContentControlZoom(data.content_id, data.data.ratio * 100));
                }

                if (transaction.event === types.PAN) {
                    const data = transaction.data.control_data;
                    dispatch(setSpaceContentControlPan(data.content_id, data.data.point_ratio));
                }

                if (transaction.event === types.TIMELINE_TOOL) {
                    const content_id = transaction.data.control_data.content_id;
                    const isPlay = transaction.data.control_data.data.isPlay;
                    const timeline = transaction.data.control_data.data.timeline;

                    dispatch(setSpaceContentControlTimeline(content_id, isPlay, timeline));
                }

                if (transaction.event === types.ACK_PLAY || transaction.event === types.PLAY_TOOL) {
                    const content_id = transaction.data.control_data.content_id;
                    const isPlay = transaction.data.control_data.data.isPlay;
                    const url = transaction.data.control_data.data.url
                        ? transaction.data.control_data.data.url
                        : null;

                    dispatch(setSpaceContentControlIsPlay(content_id, isPlay, url));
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
                }

                if (transaction.event === types.MEMO_ADDED) {
                    if (transaction.data.is_success) {
                        onNotificationOpen(transaction.data.message, 'success');
                    } else {
                        onNotificationOpen(transaction.data.message, 'error');
                    }
                }

                if (transaction.event === types.CHAT) {
                    setChatData(transaction.data);
                }

                if (transaction.event === types.ACK_CONTENT_REQUEST) {
                    onNotificationOpen('Open request has been sent', 'success');
                }

                if (transaction.event === types.NOTE_ADD) {
                    dispatch(
                        updateSpaceNote({
                            description: transaction.data.description,
                            id: transaction.data.id,
                            timeCreated: transaction.data.time_created,
                            title: transaction.data.title,
                            url: transaction.data.url,
                            type: transaction.data.type,
                            openBy: {
                                id: transaction.data.creator_id,
                                name: `${transaction.data.first_name} ${transaction.data.last_name}`,
                                profileUrl: transaction.data.profile_url,
                            },
                        }),
                    );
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


const agoraUidSocket = (spaceID, currentUserID, uid) => {
    socket.emit('zinno_event', [
        {
            transaction_id: uuid_v4(),
            type: types.REQUEST,
            option: {},
            sender_id: currentUserID,
            event: types.AGORA_UID,
            data: {
                space_id: spaceID,
                user_id: currentUserID,
                uid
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
