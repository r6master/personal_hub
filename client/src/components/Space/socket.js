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
    updateSpaceSplitScreen,
    removeSpaceSplitScreen,
    removeSpaceNote,
    updateSpaceAgoraUser,
    updateSpaceNoteThread,
} from '../../actions';
import * as types from './type';

let socket = null;
let sender_id = '';
let space_id = '';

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
        }
        if (!isAccess) {
            socketSender(types.SPACE_CLOSE);
            socket.disconnect();
            return;
        }
        notifyJoinSpace(spaceId);
    });

    socket.on('zinno_event', async transaction => {
        if (transaction.event === types.SPACE_JOIN) {
            const users = transaction.data;
            for (let id of Object.keys(users.user)) {
                users.user[id] = {
                    ...users.user[id],
                    info: {
                        firstName: users.user[id].info.first_name,
                        lastName: users.user[id].info.last_name,
                        email: users.user[id].info.email,
                        profileUrl: users.user[id].info.profile_url,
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

            if (users.controller) {
                dispatch(setSpaceController(users.controller));
            }
            dispatch(updateSpaceUser(users.user));
        }

        if (transaction.event === types.AGORA_JOIN) {
            let uid = transaction.data.uid;
            dispatch(
                updateSpaceAgoraUser({
                    [uid]: { userId: transaction.sender_id },
                }),
            );
        }

        if (transaction.event === types.AGORA_JOINED) {
            for (let key of Object.keys(transaction.data)) {
                let uid = transaction.data[key].uid;
                dispatch(
                    updateSpaceAgoraUser({
                        [uid]: { userId: key },
                    }),
                );
            }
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
            let content = transaction.data;
            content = {
                ...content,
                spaceContentId: content.space_content_id && content.space_content_id,
                info: {
                    ...content.info,
                    id: content.info.id,
                    contentId: content.info.content_id,
                    thumbnailUrl: content.info.thumbnail_url,
                },
                control: {
                    ...content.control,
                    isPlay:
                        content.control && content.control.is_play
                            ? content.control.is_play
                            : false,
                },
                openBy: {
                    ...content.open_by,
                    profileUrl: content.open_by.profile_url,
                },
            };
            delete content.space_content_id;
            delete content.info.content_id;
            delete content.control.is_play;
            delete content.info.thumbnail_url;
            delete content.open_by;
            dispatch(updateSpaceContent({ ...content, isActivated: true }));
        }

        if (transaction.event === types.CONTENT_CLOSE) {
            dispatch(removeSpaceContent(transaction.data.content_id));
        }

        if (transaction.event === types.CONTENT_ACTIVATE) {
            const activateContent = store
                .getState()
                .space.contents.find(element => element.info.id === transaction.data.content_id);
            dispatch(setSpaceActivatedContent(activateContent));
        }

        if (
            transaction.event === types.MARKUP_ADD &&
            (transaction.data.mode === types.PEN_TOOL ||
                transaction.data.mode === types.HIGHLIGHT_TOOL ||
                transaction.data.mode === types.TEXT_TOOL)
        ) {
            dispatch(updateSpaceContentMarkup(transaction.data));
        }

        if (
            transaction.event === types.MARKUP_ADD &&
            transaction.data.mode === types.POINTING_TOOL
        ) {
            dispatch(
                setSpaceContentMarkupLaser({
                    content_id: transaction.data.content_id,
                    page: transaction.data.page,
                    data: transaction.data.data,
                }),
            );
        }

        if (transaction.event === types.MARKUP_REMOVE) {
            dispatch(removeSpaceContentMarkup(transaction.data));
        }

        if (transaction.event === types.MARKUP_REMOVE_ALL) {
            dispatch(cleanSpaceContentMarkup(transaction.data.content_id));
        }

        if (transaction.event === types.CONTENT_NAVIGATION) {
            const data = transaction.data;

            if (transaction.data.mode === types.ZOOM) {
                dispatch(setSpaceContentControlZoom(data.content_id, data.data.ratio * 100));
            }
            if (transaction.data.mode === types.PAN) {
                dispatch(setSpaceContentControlPan(data.content_id, data.data.point_ratio));
            }
            if (transaction.data.mode === types.TIMELINE_TOOL) {
                const content_id = transaction.data.content_id;
                const isPlay = transaction.data.data.isPlay;
                const timeline = transaction.data.data.timeline;
                dispatch(setSpaceContentControlTimeline(content_id, isPlay, timeline));
            }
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
                        id: transaction.data.open_by.id,
                        name: transaction.data.open_by.name,
                        profileUrl: transaction.data.open_by.profile_url,
                    },
                    thread: {
                        data: [],
                        count: transaction.data.thread.count,
                        count_unread: transaction.data.thread.count_unread,
                        time_last_thread: transaction.data.time_last_thread,
                    },
                    isRead: transaction.data.is_read,
                }),
            );
        }
        if (transaction.event === types.NOTE_EDIT) {
            dispatch(
                updateSpaceNote({
                    id: transaction.data.id,
                    timeUpdated: transaction.data.time_updated,
                    description: transaction.data.description,
                    isRead: transaction.sender_id === sender_id ? true : false,
                }),
            );
        }

        if (transaction.event === types.NOTE_DELETE) {
            dispatch(
                removeSpaceNote({
                    id: transaction.data.id,
                }),
            );
        }

        if (transaction.event === types.NOTE_THREAD_ADD) {
            dispatch(
                updateSpaceNoteThread({
                    id: transaction.data.id,
                    noteItemId: transaction.data.note_item_id,
                    timeCreated: transaction.data.time_created,
                    reply: transaction.data.reply,
                    time_last_thread: transaction.data.time_last_thread,
                    createBy: {
                        id: transaction.data.create_by.id,
                        firstName: transaction.data.create_by.first_name,
                        lastName: transaction.data.create_by.last_name,
                        profileUrl: transaction.data.create_by.profile_url,
                    },
                    isRead: transaction.sender_id === sender_id ? true : transaction.data.is_read,
                }),
            );
        }

        if (transaction.event === types.UPDATE_SPACE_SPLIT_SCREEN) {
            dispatch(updateSpaceSplitScreen(transaction.data));
        }
        if (transaction.event === types.REMOVE_SPACE_SPLIT_SCREEN) {
            dispatch(removeSpaceSplitScreen(transaction.data));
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

const socketSender = (isExceptSender, event, data, target_id) => {
    if (!socket) return;
    console.log(`send socket request (${Date.now()}) : ${event}`);
    socket.emit('zinno_event', {
        sender_id: sender_id,
        space_id: space_id,
        isExceptSender,
        target_id,
        event,
        data,
    });
};

const notifyJoinSpace = () => {
    socketSender(true, types.SPACE_JOIN);
};

export const nofityExitSpace = () => {
    socketSender(false, types.SPACE_EXIT);
};

export const nofityCloseSpace = () => {
    socketSender(false, types.SPACE_CLOSE);
};

export const nofityTakeControl = () => {
    socketSender(false, types.CONTROL_TAKE);
};

export const notifySendChat = (message, time) => {
    socketSender(true, types.CHAT, { message, time });
};

export const notifyOpenContent = (content_id, option) => {
    socketSender(false, types.CONTENT_OPEN, { content_id, option });
};

export const notifyOpenScreenShare = option => {
    socketSender(false, types.SCREEN_SHARE, { option });
};

export const notifyOpenCam = option => {
    socketSender(false, types.CAM_OPEN, { option });
};

export const notifyCloseContent = content_id => {
    socketSender(false, types.CONTENT_CLOSE, { content_id });
};

export const notifyActivateContent = content_id => {
    // socketSender(false, types.CONTENT_ACTIVATE, { content_id });
    socketSender(true, types.CONTENT_ACTIVATE, { content_id });
};

export const notifyOpenRequestContent = (content_id, target_id) => {
    socketSender(null, types.CONTENT_REQUEST, { content_id }, target_id);
};

export const notifyAddMarkup = data => {
    socketSender(true, types.MARKUP_ADD, { ...data });
};

export const notifyRemoveMarkup = data => {
    socketSender(true, types.MARKUP_REMOVE, { ...data });
};

export const notifyClearMarkups = data => {
    socketSender(true, types.MARKUP_REMOVE_ALL, { ...data });
};

export const notifyUpdateNavigation = data => {
    socketSender(true, types.CONTENT_NAVIGATION, { ...data });
};

export const notifyNote = data => {
    socketSender(false, types.NOTE_ADD, { ...data });
};

export const notifySplitContent = split_screen => {
    socketSender(true, types.UPDATE_SPACE_SPLIT_SCREEN, split_screen);
};
export const notifyRemoveSplitContent = () => {
    socketSender(false, types.REMOVE_SPACE_SPLIT_SCREEN, { space_id });
};
export const notifyEditNote = data => {
    socketSender(false, types.NOTE_EDIT, { ...data });
};

export const notifyDeleteNote = data => {
    socketSender(false, types.NOTE_DELETE, { ...data });
};

export const notifyAddNoteThread = data => {
    socketSender(false, types.NOTE_THREAD_ADD, { ...data });
};

export const notifyAgora = data => {
    socketSender(true, types.AGORA_JOIN, { ...data });
};

export const unsubscribeHubSocket = () => {
    if (socket) {
        socket.disconnect();
    }
};
