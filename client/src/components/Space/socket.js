import { io } from 'socket.io-client';
import { store } from '../../index';
import {
    updateSpaceUser,
    setSpaceController,
    removeSpaceUser,
    updateSpaceContent,
    removeSpaceContent,
    setSpaceActivatedContent,
    setSpaceContentControlZoom,
    setSpaceContentControlPan,
    updateSpaceContentPointer,
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    cleanSpaceContentMarkup,
    setSpaceContentMarkupLaser,
    setSpaceContentControlTimeline,
    updateSpaceNote,
    removeSpaceNote,
    initAttendeeStatus,
    updateSpaceUserWebRtcID,
    updateSpaceNoteThread,
    setSocketConnectionStatus,
    addWindow,
    resizeWindow,
    activateWindow,
    swapWindow,
    removeWindow,
    removeWindowContent,
    setScreenLoadingStatus,
    toggleAR,
    setStreamingAvailibility,
    resetUserPointer,
    addChat
} from '../../actions';
import * as types from './type';
import { throttle } from 'lodash';

let socket = null;
let sender_id = '';
let space_id = '';
let is_rest_mode = false;

export const subscribeHubSocket = (
    spaceID,
    dispatch,
    handleOpenCloseSpaceMessage,
    isAccess,
) => {
    sender_id = store.getState().current_user.data.id;
    space_id = spaceID;
    socket = io.connect(``, {
        path: '/socket.io/space',
    });

    socket.on('connect', () => {
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log('zinnoSPACE socket connected');
        }

        is_rest_mode = false;
        if (!isAccess) {
            socketSender(types.SPACE_CLOSE);
            socket.disconnect();
            return;
        }
        notifyJoinSpace(space_id);
        dispatch(setSocketConnectionStatus(true));

        if (!sender_id) {
            console.log(`sender_id not exist : sender_id ${sender_id}`);
        }
        if (!space_id) {
            console.log(`space_id not exist : space_id ${space_id}`);
        }
    });

    socket.on('zinno_event', async transaction => {
        try {
            if (transaction.event === types.SPACE_JOIN) {
                console.log(`someone joined space, streaming availability : ${transaction.data.is_streaming_available}`);
                const users = transaction.data;
                if (users.controller) {
                    dispatch(setSpaceController(users.controller));
                }
                //사용자 정보 업데이트, 아고라는 임시아이디로 들어옴
                dispatch(updateSpaceUser(users.user));
                //스트리밍 가능한지 여부
                dispatch(setStreamingAvailibility(transaction.data.is_streaming_available));
            }

            // 다른사람이 접속했을 때: 추가된 아고라 id 가져오기
            if (transaction.event === types.AGORA_JOIN) {
                //uid 업데이트
                dispatch(
                    updateSpaceUserWebRtcID({user_id: transaction.sender_id, uid: transaction.data[transaction.sender_id].uid}),
                );

                let isMute = store.getState().space.attendees_status[transaction.sender_id]?.mute
                //기본 mute설정
                dispatch(initAttendeeStatus(transaction.sender_id, isMute));
                // dispatch(initAttendeeStatus(transaction.sender_id, false));
            }

            // 내가 접속했을 때: 스페이스내 전체 유저의 아고라 id 가져오기
            if (transaction.event === types.AGORA_JOINED) {
                for (let key of Object.keys(transaction.data)) {
                    //uid 업데이트
                    dispatch(
                        updateSpaceUserWebRtcID({user_id: key, uid: transaction.data[key].uid})
                    );
                    let isMute = store.getState().space.attendees_status[key]?.mute
                    //기본 mute설정
                    // 처음 접속 했을때 key === sender_id(본인)은 mute 해제
                    // key !== sender_id(다른 사람) 일단 mute 후 연결 완료 후 audio track 생성시 재설정 
                    // dispatch(initAttendeeStatus(key, isMute));
                    dispatch(initAttendeeStatus(key, key === sender_id ? isMute: true));
                }
            }

            if (transaction.event === types.SPACE_EXIT) {
                console.log(`someone exited space, streaming availability : ${transaction.data.is_streaming_available}`);
                dispatch(removeSpaceUser(transaction.sender_id));
                dispatch(resetUserPointer(transaction.sender_id))
                //스트리밍 가능한지 여부
                dispatch(setStreamingAvailibility(transaction.data.is_streaming_available));
            }

            if (transaction.event === types.SPACE_CLOSE) {
                console.log(`space closed, streaming availability : ${transaction.data.is_streaming_available}`);
                handleOpenCloseSpaceMessage(transaction.event);
                //스트리밍 가능한지 여부
                dispatch(setStreamingAvailibility(transaction.data.is_streaming_available));
            }

            if (transaction.event === types.SPACE_CLOSE || transaction.event === types.ACCOUNT_REDUNDANCY) {
                console.log(`redundant account joined automatically exsting from space`);
                handleOpenCloseSpaceMessage(transaction.event);
            }

            if (transaction.event === types.CONTROL_TAKE) {
                if (transaction.data.controller !== undefined) {
                    dispatch(setSpaceController(transaction.data.controller));
                }
            }

            if (transaction.event === types.CHAT) {
                //채팅 상태 업데이트
                dispatch(addChat(transaction.data));
            }

            if (
                transaction.event === types.CONTENT_OPEN ||
                transaction.event === types.CAM_OPEN ||
                transaction.event === types.SCREEN_SHARE
            ) {
                let content = transaction.data;
                const controller = store.getState().space.controller;
                const currentUser = store.getState().current_user.data.id

                if(transaction.event === types.CAM_OPEN){
                    dispatch(setScreenLoadingStatus('loading'));
                }
                dispatch(updateSpaceContent({ ...content }));

                const target_window = transaction.data.target_window;
                if(controller === currentUser){
                    notifyActivateContent(target_window ? target_window : 0, content.info.id);
                    dispatch(setSpaceActivatedContent( content.info.id, target_window ? target_window : 0));
                }
            }

            if (transaction.event === types.CONTENTS_OPEN) {
                let contents =  transaction.data.contents;

                for (let i = 0; i < contents.length; i++) {
                    const content = contents[i];
                    if(content){
                        dispatch(updateSpaceContent({ ...content }));
                    }
                }

                const target_window = transaction.data.target_window;
                dispatch(setSpaceActivatedContent( contents[contents.length-1].info.id, target_window ? target_window : 0));
            }

            if (transaction.event === types.CONTENT_CLOSE) {
                if(transaction.data.target_window !== null){
                    dispatch(removeWindowContent(transaction.data.target_window));
                }
                dispatch(
                    removeSpaceContent(
                        transaction.data.target_window,
                        transaction.data.space_content_id,
                    ),
                );
            }

            if (transaction.event === types.CONTENT_ACTIVATE) {
                const activateContent = store
                    .getState()
                    .space.contents.find(
                        element => element.info.id === transaction.data.space_content_id,
                    );
                const space_content_id = activateContent ? activateContent?.info.id : null;
                const target_window = transaction.data?.target_window;

                dispatch(setSpaceActivatedContent(space_content_id, target_window));
            }

            if (transaction.event === types.POINTER){
                dispatch(updateSpaceContentPointer(transaction.data));
            }

            if (
                transaction.event === types.MARKUP_ADD &&
                (transaction.data.type === types.PEN_TOOL ||
                    transaction.data.type === types.HIGHLIGHT_TOOL ||
                    transaction.data.type === types.SHAPE_TOOL ||
                    transaction.data.type === types.TEXT_TOOL)
            ) {

                dispatch(updateSpaceContentMarkup(transaction.data));
            }

            if (
                transaction.event === types.MARKUP_ADD &&
                transaction.data.type === types.POINTING_TOOL
            ) {
                dispatch(
                    setSpaceContentMarkupLaser({
                        space_content_id: transaction.data.space_content_id,
                        page: transaction.data.data.page,
                        data: transaction.data.data.points,
                    }),
                );
            }

            if (transaction.event === types.MARKUP_REMOVE) {
                dispatch(removeSpaceContentMarkup(transaction.data));
            }

            if (transaction.event === types.MARKUP_REMOVE_ALL) {
                dispatch(cleanSpaceContentMarkup(transaction.data.space_content_id));
            }

            if (transaction.event === types.CONTENT_NAVIGATION) {
                const data = transaction.data;

                if (transaction.data.type === types.ZOOM) {
                    dispatch(setSpaceContentControlZoom(data.space_content_id, data.data.ratio * 100));
                }
                if (transaction.data.type === types.PAN) {
                    dispatch(
                        setSpaceContentControlPan(
                            data.space_content_id,
                            data.data.point_ratio,
                            data.data.sync_ratio,
                        ),
                    );
                }
                if (transaction.data.type === types.TIMELINE_TOOL) {
                    const space_content_id = transaction.data.space_content_id;
                    const is_play = transaction.data.data.is_play;
                    const timeline = transaction.data.data.timeline;
                    dispatch(setSpaceContentControlTimeline(space_content_id, is_play, timeline));
                }
            }

            if (transaction.event === types.NOTE_ADD_V2) {
                dispatch(updateSpaceNote(transaction.data));
            }

            if (transaction.event === types.NOTE_ADD) {
                dispatch(updateSpaceNote(transaction.data));
            }

            if (transaction.event === types.NOTE_EDIT) {
                dispatch(updateSpaceNote(transaction.data));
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
                        ...transaction.data,
                        is_read: transaction.sender_id === sender_id ? true : transaction.data.is_read,
                    }),
                );
            }

            if (transaction.event === types.WINDOW_ADD) {
                const windowInfo = transaction.data;
                dispatch(
                    addWindow(windowInfo.target_window, windowInfo.active_window, windowInfo.windows),
                );
            }

            if (transaction.event === types.WINDOW_RESIZE) {
                const windowInfo = transaction.data;
                dispatch(resizeWindow(windowInfo));
            }

            if (transaction.event === types.WINDOW_ACTIVATE) {
                const windowInfo = transaction.data;
                dispatch(activateWindow(windowInfo.active_window));
            }

            if (transaction.event === types.WINDOW_SWAP) {
                const windowInfo = transaction.data;
                dispatch(swapWindow(windowInfo));
            }

            if (transaction.event === types.WINDOW_REMOVE) {
                const windowInfo = transaction.data;
                dispatch(removeWindow(windowInfo));
            }
            
            if (transaction.event === types.AR_ON_OFF) {
                const {space_content_id, is_ar_on} = transaction.data
                dispatch(toggleAR(space_content_id, is_ar_on));
            }


        } catch (error) {
            console.error(error);
        }
    });

    socket.on('disconnect', () => {
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log('zinnoSPACE socket disconnected');
        }
        if (is_rest_mode === false) {
            dispatch(setSocketConnectionStatus(false));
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
    if(!sender_id) {
        console.log('failed to get sender_id, retrieve sender id again');
        sender_id = store.getState().current_user.data.id;
    }
    if(event !== 'pointer') {
        console.log(`send socket request (${Date.now()}) : ${event}`);
    }
    socket.emit('zinno_event', {
        sender_id: sender_id,
        space_id: space_id,
        isExceptSender,
        target_id,
        event,
        data,
    });
};

export const socketDisconnect = () => {
    is_rest_mode = true;
    socket.disconnect();
};

const notifyJoinSpace = () => {
    socketSender(false, types.SPACE_JOIN);
};

export const loggingServer = message => {
    if (!socket) return;

    socket.emit('zinno_client_log', {
        sender_id: sender_id,
        space_id: space_id,
        message,
    });
};

export const nofityExitSpace = () => {
    socketSender(false, types.SPACE_EXIT);
    if (socket) socket.disconnect();
};

export const nofityCloseSpace = () => {
    socketSender(false, types.SPACE_CLOSE);
    if (socket) socket.disconnect();
};

export const nofityTakeControl = () => {
    socketSender(false, types.CONTROL_TAKE);
};

export const notifySendChat = (message, format) => {
    socketSender(true, types.CHAT, { message, format });
};

export const notifyOpenContent = (target_window, content_id, option) => {
    if (content_id) {
        socketSender(false, types.CONTENT_OPEN, { target_window: target_window ? target_window : 0, content_id, option });
    }
};

export const notifyOpenContents = (target_window, contents) => {
    socketSender(false, types.CONTENTS_OPEN, { target_window: target_window ? target_window : 0, contents });
};

export const notifyOpenScreenShare = (target_window, option) => {
    socketSender(false, types.SCREEN_SHARE, { target_window: target_window ? target_window : 0, option });
};

export const notifyOpenCam = (target_window, option) => {
    socketSender(false, types.CAM_OPEN, { target_window: target_window ? target_window : 0, option });
};

export const notifyCloseContent = (target_window, space_content_id) => {
    if (space_content_id) {
        target_window = parseInt(target_window, 10);
        socketSender(false, types.CONTENT_CLOSE, { target_window, space_content_id });
    }
};

export const notifyActivateContent = (target_window, space_content_id) => {
    if (space_content_id !== undefined) {
        target_window = parseInt(target_window, 10);
        socketSender(true, types.CONTENT_ACTIVATE, { target_window: target_window ? target_window : 0, space_content_id });
    }
};

export const notifyOpenRequestContent = (target_window, content_id, target_id) => {
    if (content_id) {
        socketSender(null, types.CONTENT_REQUEST, { target_window: target_window ? target_window : 0, content_id }, target_id);
    }
};

export const notifyPointer = throttle((data)=> {
    socketSender(true, types.POINTER, { ...data });
},types.SOCKET_PREVENT_INTERVAL)

export const notifyUpdateNavigation = throttle((data)=> {
    socketSender(true, types.CONTENT_NAVIGATION, { ...data });
},types.SOCKET_PREVENT_INTERVAL)

export const notifyAddMarkup = data => {
    socketSender(true, types.MARKUP_ADD, { ...data });
};

export const notifyRemoveMarkup = data => {
    socketSender(true, types.MARKUP_REMOVE, { ...data });
};

export const notifyClearMarkups = data => {
    socketSender(true, types.MARKUP_REMOVE_ALL, { ...data });
};

export const notifyNote = data => {
    socketSender(false, types.NOTE_ADD, { ...data });
};
export const notifyNoteV2 = data => {
    socketSender(false, types.NOTE_ADD_V2, { ...data });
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

export const notifyAgoraJoin = data => {
    socketSender(true, types.AGORA_JOIN, { ...data });
};

export const notifyAgoraLeft = data => {
    socketSender(true, types.AGORA_LEFT);
};

export const notifyWindowAdd = (target_window, active_window, windows) => {
    target_window = parseInt(target_window, 10);
    socketSender(false, types.WINDOW_ADD, { target_window: target_window ? target_window : 0, active_window, windows });
};

export const notifyWindowResize = windows => {
    socketSender(true, types.WINDOW_RESIZE, { ...windows });
};

export const notifyWindowRemove = (target_window, active_window, windows) => {
    target_window = parseInt(target_window, 10);
    active_window = parseInt(active_window, 10);
    socketSender(true, types.WINDOW_REMOVE, { target_window, active_window, windows });
};

export const notifyWindowActivate = active_window => {
    active_window = parseInt(active_window, 10);
    socketSender(false, types.WINDOW_ACTIVATE, { active_window });
};

export const notifyWindowSwap = (active_window, windows) => {
    active_window = parseInt(active_window, 10);
    socketSender(false, types.WINDOW_SWAP, { active_window, windows });
};

export const unsubscribeHubSocket = () => {
    if (socket) {
        socket.disconnect();
    }
};
