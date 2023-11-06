import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import { useHistory } from 'react-router-dom';
import '../Style/Space.css';

import {
    subscribeHubSocket,
    unsubscribeHubSocket,
    nofityTakeControl,
    nofityExitSpace,
    nofityCloseSpace,
    notifyActivateContent,
} from '../socket';
import Chat from '../View/Chat/Chat';
import Notes from '../View/Note';
import InfoNotification from '../../Common/ETC/InfoNotification';
import WebRTC from '../View/WebRTC/WebRTC';
import * as types from '../type';
import NoteIcon from '../../Common/Icon/NoteIcon';
import QuickCaptureIcon from '../../Common/Icon/QuickCapture';
import ChatIcon from '../../Common/Icon/Chat';
import FollowIcon from '../../Common/Icon/Follow';
import SideToolButton from '../View/SideToolButton';
import Bookmark from '../../Common/Icon/Bookmark';
import {
    resetSpace,
    resetSpaceActivatedContent,
    setSpace,
    setSpaceContentIsFollow,
    updateSpaceNoteRead,
    setSpaceActivatedContent,
    resetSpaceSelectedNote,
    setSpaceLocalDevice,
    setIsCamera,
} from '../../../actions';
import RenderingViewer from '../View/Viewer/RenderingViewer';
import SpaceHeader from './SpaceHeader';
import ContentList from './ContentList';

const Space = props => {
    const dispatch = useDispatch();
    const history = useHistory();
    const space = useSelector(state => state.space);
    const mainMenus = useSelector(state => state.current_user.data.menu?.main_menus);
    const currentUser = useSelector(state => state.current_user);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);

    const [spaceChat, setSpaceChat] = React.useState({
        isNew: false,
        messages: [],
    });

    const [isComponentReset, setIsComponentReset] = React.useState(false);
    const [isChat, setIsChat] = React.useState(false);
    const [isQuickCapture, setIsQuickCapture] = React.useState(false);
    const [isNoteCapture, setisNoteCapture] = React.useState(false);
    const [isNotes, setIsNotes] = React.useState(false);
    const [isEndSpace, setIsEndSpace] = React.useState(false);
    const [isScreenShare, setIsScreenShare] = React.useState(false);
    const [isCam, setIsCam] = React.useState(false);
    const [isOpenContentSearch, setIsOpenContentSearch] = React.useState(false);
    const [isContentList, setIsContentList] = React.useState(false);
    const [isVideoChapterOpen, setIsVideoChapterOpen] = React.useState(false);
    const [isMute, setIsMute] = React.useState(false);
    const [isSound, setIsSound] = React.useState(true);
    const [isSplitView, setIsSplitView] = React.useState(false);
    const [screenStream, setScreenStream] = React.useState(null);
  

    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });

    const isQuickCapturing = React.useRef(null);

    React.useEffect(() => {
        // Clean up the socket when the component is unmounted or the space is closed
        return () => {
            handleExitSpace();
        };
    }, []);
    

    React.useEffect(() => {
        if (!space.info.id) initSpaceInfo(props.space_id);
        return () => {
            dispatch(resetSpace());
        };
    }, [currentUser && currentUser.data]);

    React.useEffect(() => {
        if (!windowInfo?.ratio) return;
        if (Object.keys(windowInfo?.ratio).length >= 2) {
            setIsSplitView(true);
        } else setIsSplitView(false);
    }, [windowInfo?.ratio]);

    React.useEffect(() => {
        setIsMute(space.attendees[currentUser.id]?.status.mute);
    }, [currentUser]);

    React.useEffect(() => {
        dispatch(resetSpaceSelectedNote());
        if (space.controller !== currentUser.data.id && isSplitView) {
            setIsContentList(false);
        }
    }, [space.controller]);

    React.useEffect(() => {
        // dispatch(updateSpaceLocalDevice({deviceType:'speaker', data:true}));
        dispatch(setSpaceLocalDevice({ deviceType: 'speaker', data: true }));
    }, [space.info?.id]);

    // space가 join되었을때 탭닫기, 창나가기를 할때 space 종료 처리 event 추가
    React.useEffect(() => {
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log('add unexpected space exit event handling');
        }

        //1. window event
        window.addEventListener('beforeunload', e =>
            handleDisconnect(e, space.id, currentUser.data.id),
        );
        window.addEventListener('unload', e => handleDisconnect(e, space.id, currentUser.data.id));
        return () => {
            dispatch(resetSpace());
            dispatch(resetSpaceActivatedContent());
            setIsComponentReset(true);
            window.removeEventListener('beforeunload', e =>
                handleDisconnect(e, space.id, currentUser.data.id),
            );
            window.removeEventListener('unload', e =>
                handleDisconnect(e, space.id, currentUser.data.id),
            );
        };
    }, [space && space.id]);

    React.useEffect(() => {
        if (isSplitView && space.controller !== currentUser.data.id) {
            setIsContentList(false);
        }
    }, [isSplitView]);

    const handleChapterFrameOpen = () => {
        setIsVideoChapterOpen(!isVideoChapterOpen);
        if (isContentList) {
            setIsContentList(false);
        }
    };

    const initSpaceInfo = async spaceId => {
        const request = await axios.put(
            `/api/space_join`,
            {
                space_id: spaceId,
            },
            await checkTokenExpire(),
        );

        const { is_success, message } = request.data;
        let { result } = request.data;

        if (is_success) {
            const windows = result.space_option.window_info?.windows;
            if (!windows || windows.length === 0) {
                const target_window = 0;
                const active_window = 0;
                const ratio = {
                    [0]: 1,
                };

                result.space_option.window_info = {
                    target_window,
                    active_window,
                    ratio,
                };
            } else {
                let contents = {};
                let ratio = {};

                for (let key of Object.keys(windows)) {
                    if (windows[key].ratio)
                        ratio = {
                            ...ratio,
                            [key]: windows[key].ratio,
                        };

                    if (windows[key].space_content_id || windows[key].space_content_id === null)
                        contents = {
                            ...contents,
                            [key]: windows[key].space_content_id,
                        };
                }

                delete result.space_option.window_info.windows;
                result.space_option.window_info.contents = contents;
                result.space_option.window_info.ratio = ratio;
            }

            result.notes = {
                selected_note: {},
                data: result.notes,
            };

            dispatch(setSpace(result));
            if (result.contents.length === 0) {
                dispatch(resetSpaceActivatedContent());
            }

            if (windows && result.contents.length > 0 && Object.keys(windows).length >= 1) {
                const spaceWindow = result.space_option.window_info;
                dispatch(
                    setSpaceActivatedContent(
                        // result.active_content,
                        spaceWindow.contents[spaceWindow.active_window],
                        spaceWindow.active_window,
                    ),
                );
            }

            console.log(`---------------socket current user ${currentUser.data.id}`);
            subscribeHubSocket(dispatch, handleOpenCloseSpaceMessage, true, handleSetChatData);
        } else {
            setNotificationStatus({
                open: true,
                success: true,
                successText: '',
                failText: 'There is no visitor information.',
                text: '',
                progress: 0,
            });
            setIsComponentReset(true);
            history.push(mainMenus[0].url);
        }
    };

    const handleNotificationStatusClose = () => {
        setNotificationStatus({
            open: false,
            success: undefined,
            successText: '',
            failText: '',
            text: '',
            progress: 0,
        });
    };

    const handleSetChatData = data => {
        let messages = spaceChat.messages;
        messages.push(data);
        if (isChat) {
            setSpaceChat({
                isNew: false,
                messages: messages,
            });
        } else {
            setSpaceChat({
                isNew: true,
                messages: messages,
            });
        }
    };

    const handleDisconnect = e => {
        e.preventDefault();
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log('unexpected space exit detected');
        }
        // handleExitSpace();
    };



    const handleOpenCloseSpaceMessage = () => {
        setIsEndSpace(true);
    };

    const handleTakeControlClick = async () => {
        if (isVideoChapterOpen === true) setIsVideoChapterOpen(false);
        setIsContentList(true);
        const content = space.contents.find(element => element.info.id === space.active_content);
        nofityTakeControl();
        if (content) {
            notifyActivateContent(windowInfo.active_window, content.info.id);
        }
    };

    const handleOpenContentModalOpen = () => {
        setIsOpenContentSearch(!isOpenContentSearch);
    };

    const handleChatClick = () => {
        setIsChat(!isChat);
        if (isChat) {
            setSpaceChat(prevSpaceChat => {
                return { ...prevSpaceChat, isNew: false };
            });
        } else {
            setIsNotes(false);
        }
    };

    const handleNoteClick = async () => {
        setIsNotes(!isNotes);
        if (!isNotes) {
            setIsChat(false);
        }
        const newNotes = space.notes.data?.filter(element => element.is_read === false);
        if (newNotes && newNotes.length > 0) {
            const notes = newNotes.map(el => el.id);
            const request = await axios.put(
                `/api/note_read`,
                { notes: notes },
                await checkTokenExpire(),
            );
            const { is_success } = request.data;
            if (is_success) {
                dispatch(updateSpaceNoteRead(notes));
            }
        }
    };

    const handleMoveToLobby = () => {
        history.push(mainMenus[0].url);
    }

    const handleExitSpace = async () => {
        const request = await axios.put(
            `/api/space_exit`,
            {
                space_id: space.info.id,
            },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            console.log('exited from space');
            setIsComponentReset(true);
            nofityExitSpace(space.info.id, currentUser.data.id);
            dispatch(resetSpaceActivatedContent());
            
        }
    };

    const handleClearSpace = () => {
        try {
            unsubscribeHubSocket();
            dispatch(resetSpaceActivatedContent());
        } catch (e) {
            console.log('[ERROR] ' + e.message);
            console.log('clearing space failed');
        } finally {
            setIsComponentReset(true);
            history.push(mainMenus[0].url);
        }
    };

    const handleEndSpace = async () => {
        const request = await axios.put(
            `/api/space_quit`,
            {
                space_id: space.info.id,
            },
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            nofityCloseSpace();
        }

        handleClearSpace();
    };

    const renderFollowButton = () => {
        let result = [];

        const content = space.contents.find(element => {
            return element.info.id === space.active_content;
        });
        if (
            content &&
            space.controller !== currentUser.data.id &&
            (content.info.type === types.IMAGE_TOOL ||
                content.info.type === types.QUICK_CAPTURE_TOOL ||
                content.info.type === types.PDF_TOOL)
        ) {
            result.push(
                <SideToolButton
                    key={`${content.info.id}-follow_icon`}
                    onClick={() => {
                        dispatch(setSpaceContentIsFollow(content.info.id, !content.is_follow));
                    }}
                    isActive={content?.is_follow}
                    activeColor={'#FF6565'}
                    icon={<FollowIcon color={content?.is_follow ? '#ffffff' : null} />}
                />,
            );
        }
        return result;
    };

    const renderTagButton = () => {
        let result = [];
        const content = space.contents.find(element => element.info.id === space.active_content);
        if (
            content?.info?.type === types.VIDEO_TOOL &&
            content?.sub_contents &&
            content?.sub_contents.length > 0
        ) {
            result.push(
                <SideToolButton
                    key={`${content.info.id}-chapter_icon`}
                    onClick={e => {
                        handleChapterFrameOpen();
                        e.stopPropagation();
                    }}
                    isActive={isVideoChapterOpen}
                    activeColor={'#3E7BFA'}
                    icon={<Bookmark color={isVideoChapterOpen ? '#ffffff' : null} />}
                />,
            );
        }
        return result;
    };

    const renderRightSideToolList = () => {
        const contentType = space.contents.find(element => {
            return element?.info?.id === space.active_content;
        })?.info?.type;
        const isBundleContent = contentType === 'bundle' ? true : false;
        return (
            <div
                className={
                    !isNotes && !isChat
                        ? 'RightSidebarContainer RightSidebarContainerOpen'
                        : 'RightSidebarContainer'
                }
                style={{ height: isNotes || isChat ? '100%' : null }}
            >
                {!isNotes && !isNoteCapture && !isChat && (
                    <div className="ControlButtonsContainer">
                        <SideToolButton
                            key={`chat_icon`}
                            onClick={handleChatClick}
                            isActive={isChat}
                            activeColor={'#2D3E60'}
                            icon={<ChatIcon color={isChat ? '#ffffff' : null} />}
                            isNotification={spaceChat.isNew}
                            title={'Chat'}
                        />
                        {
                            <SideToolButton
                                title={'Note'}
                                key={`note_icon`}
                                onClick={handleNoteClick}
                                isActive={isNotes}
                                disabled={
                                    space.contents?.length === 0 &&
                                    (!space.notes.data || space.notes.data?.length === 0)
                                }
                                activeColor={'#2D3E60'}
                                icon={
                                    <NoteIcon
                                        opacity={
                                            space.contents?.length === 0 &&
                                            (!space.notes.data || space.notes.data?.length === 0)
                                                ? '0.6'
                                                : null
                                        }
                                    />
                                }
                                isNotification={
                                    space.notes.data?.filter(note => note.is_read === false)
                                        .length > 0 ||
                                    space.notes.data?.some(
                                        note => parseInt(note.thread.count_unread) > 0,
                                    )
                                        ? true
                                        : false
                                }
                            />
                        }
                        {
                            <SideToolButton
                                title="Qiuck Capture"
                                key={`qc_icon`}
                                onClick={() => {
                                    if (!isQuickCapturing.current) {
                                        handleChangeQuickcapture(true);
                                        isQuickCapturing.current = true;
                                    } else {
                                        console.log(isQuickCapturing.current);
                                    }
                                }}
                                isActive={isQuickCapture}
                                activeColor={'#2D3E60'}
                                disabled={
                                    space.controller !== currentUser.data.id ||
                                    space.contents?.length === 0 ||
                                    isSplitView ||
                                    isQuickCapturing.current === true ||
                                    isBundleContent
                                }
                                icon={
                                    <QuickCaptureIcon
                                        opacity={
                                            space.controller !== currentUser.data.id ||
                                            space.contents?.length === 0 ||
                                            isSplitView ||
                                            isBundleContent
                                                ? '0.6'
                                                : null
                                        }
                                    />
                                }
                            />
                        }
                        {renderFollowButton()}
                        {renderTagButton()}
                    </div>
                )}

                {!isNotes && (
                    <div className="ChatContainer">
                        {isChat && (
                            <Chat
                                onChatClose={handleChatClick}
                                spaceChat={spaceChat}
                                onSetChatData={handleSetChatData}
                            />
                        )}
                    </div>
                )}
                {isNotes && (
                    <Notes
                        setIsNotes={setIsNotes}
                        setisNoteCapture={setisNoteCapture}
                        isControl={space.controller === currentUser.data.id}
                        setNotificationStatus={setNotificationStatus}
                        isSplitView={isSplitView}
                    />
                )}
            </div>
        );
    };

    const handleChangeQuickcapture = value => {
        setIsQuickCapture(value);
    };

    const handleContentListOpen = () => {
        setIsContentList(!isContentList);
        if (isVideoChapterOpen) {
            setIsVideoChapterOpen(false);
        }
    };

    const handleStartScreenShare = async(isOpen) => {
        // 이미 화면 공유중이면 작동 x
        if(isScreenShare && isOpen === true)return
        setIsScreenShare(isOpen);

        if(isOpen){
            //화면공유창 열기
            const stream = await openScreen();
            setScreenStream(stream);
            // screen share 기능이 시작되면 isCam off(확실히 하기 위해)
            dispatch(setIsCamera(false))
        }
    };

    const openScreen = async () => {
        try {
            return await navigator.mediaDevices.getDisplayMedia({ video: true });
        } catch (error) {
            console.error('Error accessing screen:', error);
            return null;
        }
    };

    return (
        <>
            {space && space.info.id && (
                <div className="SpaceContainer">
                    <SpaceHeader
                        onClickSpeakerButton={setIsSound}
                        onClickMicButton={setIsMute}
                        onExitSpace={handleMoveToLobby}
                        onEndSpace={handleEndSpace}
                        onContentListOpen={handleContentListOpen}
                        onTakeControl={handleTakeControlClick}
                        onStartScreenShare={handleStartScreenShare}
                        setNotificationStatus={setNotificationStatus}
                        isSound={isSound}
                        isMute={isMute}
                        isSplitView={isSplitView}
                        isContentList={isContentList}
                        isEndSpace={isEndSpace}
                    />
                    <div className="ContentsContainer">
                        <ContentList
                            isContentList={isContentList}
                            isVideoChapterOpen={isVideoChapterOpen}
                            isSplitView={isSplitView}
                            onOpenScreenShare={handleStartScreenShare}
                            onClickOpenContentButton={handleOpenContentModalOpen}
                        />
                        <img
                            className={
                                space &&
                                space.notes &&
                                space.notes.selected_note &&
                                space.notes.selected_note.id
                                    ? 'NoteImage'
                                    : 'DisplayNone'
                            }
                            src={
                                space &&
                                space.notes &&
                                space.notes.selected_note &&
                                space.notes.selected_note.url
                            }
                        />

                        <RenderingViewer
                            isNoteViewOpen={
                                space &&
                                space.notes &&
                                space.notes.selected_note &&
                                space.notes.selected_note.id
                            }
                            isQuickCapture={isQuickCapture}
                            isNoteCapture={isNoteCapture}
                            isVideoChapterOpen={isVideoChapterOpen}
                            notificationStatus={notificationStatus}
                            isChat={isChat}
                            isContentList={isContentList}
                            setIsQuickCapture={value => {
                                handleChangeQuickcapture(value);
                                isQuickCapturing.current = false;
                            }}
                            setIsVideoChapterOpen={setIsVideoChapterOpen}
                            setNotificationStatus={setNotificationStatus}
                        />

                        {space && space.info.id && (
                            <WebRTC
                                currentUserID={currentUser.data.id}
                                isScreenShare={isScreenShare}
                                isCam={isCam}
                                isComponentReset={isComponentReset}
                                isMute={isMute}
                                isSound={isSound}
                                onStartScreenShare={handleStartScreenShare}
                                screenStream={screenStream}
                            />
                        )}
                        {renderRightSideToolList()}
                        <InfoNotification
                            isOpen={notificationStatus.open}
                            progressValue={notificationStatus.progress}
                            text={notificationStatus.text}
                            onOpen={handleNotificationStatusClose}
                            buttonText={'Cancel'}
                            isSuccess={notificationStatus.success}
                            successText={notificationStatus.successText}
                            failText={notificationStatus.failText}
                        />
                    </div>
                </div>
            )}
        </>
    );
};
export default React.memo(Space);
