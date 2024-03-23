import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import '../Style/Space.css';

import {
    subscribeHubSocket,
    unsubscribeHubSocket,
    nofityTakeControl,
    nofityExitSpace,
    nofityCloseSpace,
    notifyActivateContent,
    notifyOpenContent
} from '../socket';
import Chat from '../../Chat/Chat';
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
    updateSpaceInfo,
    setSpaceContentIsFollow,
    updateSpaceNoteRead,
    setSpaceActivatedContent,
    resetSpaceSelectedNote,
    setSpaceSelectedDeviceID,
    setAgoraConnectionStatus,
    resetChat,
    setSpaceCapturedContent
} from '../../../actions';
import { joinSpace, getSpace, exitSpace, readNote, quitSpace, openContent } from '../../../actions/db';
import RenderingViewer from '../View/Viewer/RenderingViewer';
import SpaceHeader from './SpaceHeader';
import ContentList from './ContentList';
import useDisplay from '../../../utils/CustomHooks/useDisplay';
import ExitTimer from './ExitTimer';

const Space = props => {
    const { space_id } = props;
    const dispatch = useDispatch();
    const history = useHistory();
    const spaceContents = useSelector(state => state.space.contents);
    const spaceInfo = useSelector(state => state.space.info);
    const spaceController = useSelector(state => state.space.controller);
    const spaceActiveContent = useSelector(state => state.space.active_content);
    const spaceNotes = useSelector(state => state.space.notes);
    const chats = useSelector(state => state.chat.chats);
    const mainMenus = useSelector(state => state.current_user.data?.menu?.main_menus);
    const currentUser = useSelector(state => state.current_user.data);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const [isOpenChat, setIsOpenChat] = React.useState(false);
    const [isQuickCapture, setIsQuickCapture] = React.useState(false);
    const [isNoteCapture, setIsNoteCapture] = React.useState(false);
    const [isOpenNote, setIsOpenNote] = React.useState(false);
    const [isEndSpace, setIsEndSpace] = React.useState(false);
    const [isAccountRedundancy, setIsAccountRedundancy] = React.useState(false);
    const [isContentList, setIsContentList] = React.useState(false);
    const [isVideoChapterOpen, setIsVideoChapterOpen] = React.useState(false);
    const [isMute, setIsMute] = React.useState(false);
    const [isPlaySound, setIsPlaySound] = React.useState(true);
    const [isSplitView, setIsSplitView] = React.useState(false);
    const [screenShareTrack, setScreenShareTrack] = React.useState(null);
    const [noteImg, setNoteImg] = React.useState(null);

    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });

    const isQuickCapturing = React.useRef(null);
    const { display } = useDisplay();

    React.useEffect(() => {
        // dispatch(resetChat());
    }, []);

    React.useEffect(() => {
        if (!currentUser?.id) return;
        //스페이스 초기화 및 db에 입장 업데이트
        initSpaceInfo(space_id);

        dispatch(setSpaceSelectedDeviceID({ deviceType: 'speaker', data: true }));

        //비정상 종료시 핸들링 로직: 스페이스 핸들링용
        window.onpopstate = handleDisconnect;
        window.addEventListener('beforeunload', handleDisconnect);
        //네트워크 중지 감지 로직
        window.addEventListener('offline', handleOffline);
        window.addEventListener('online', handleOnline);

        return () => {
            window.onpopstate = null;
            window.removeEventListener('beforeunload', handleDisconnect);

            handleExitSpace();
        };
    }, [currentUser?.id]);

    React.useEffect(() => {
        if (!spaceInfo.id) return;

        // db에 입장 업데이트 되었으므로 데이터 동기화용 소켓 연결
        subscribeHubSocket(space_id, dispatch, handleOpenCloseSpaceMessage, true);
    }, [spaceInfo]);

    React.useEffect(() => {
        if (!windowInfo?.ratio) return;
        if (Object.keys(windowInfo?.ratio).length >= 2) {
            setIsSplitView(true);
        } else setIsSplitView(false);
    }, [windowInfo?.ratio]);

    React.useEffect(() => {
        dispatch(resetSpaceSelectedNote());
        if (spaceController !== currentUser?.id && isSplitView) {
            setIsContentList(false);
        }
    }, [spaceController]);

    React.useEffect(() => {
        if (isSplitView && spaceController !== currentUser.id) {
            setIsContentList(false);
        }
    }, [isSplitView]);

    const handleChapterFrameOpen = () => {
        setIsVideoChapterOpen(!isVideoChapterOpen);
        if (isContentList) {
            setIsContentList(false);
        }
    };

    const handleDisconnect = e => {
        e.preventDefault();
        e.returnValue = '';
        alert('unexpected space exit detected');
        console.log('unexpected space exit detected');
        handleExitSpace();
    };

    const handleOffline = e => {
        e.preventDefault();
        e.returnValue = '';
        setNotificationStatus({
            open: true,
            success: false,
            successText: '',
            failText: 'Network is disconnected, please check your network connection.',
            text: '',
            progress: 0,
        });
    };

    const handleOnline = e => {
        e.preventDefault();
        e.returnValue = '';
        setNotificationStatus({
            open: false,
            success: undefined,
            successText: '',
            failText: '',
            text: '',
            progress: 0,
        });
    };

    const initSpaceInfo = async spaceId => {
        console.log('joining space');
        const { success, space, message } = await joinSpace(spaceId);
        if (success) {
            console.log('user join updated to db');
            const windows = space.space_option.window_info?.windows;
            if (!windows || windows.length === 0) {
                const target_window = 0;
                const active_window = 0;
                const ratio = {
                    0: 1,
                };

                space.space_option.window_info = {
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

                delete space.space_option.window_info.windows;
                space.space_option.window_info.contents = contents;
                space.space_option.window_info.ratio = ratio;
            }

            space.notes = {
                selected_note: {},
                data: space.notes,
            };

            dispatch(setSpace(space));
            if (space.contents.length === 0) {
                dispatch(resetSpaceActivatedContent());
            }

            if (windows && space.contents.length > 0 && Object.keys(windows).length >= 1) {
                const spaceWindow = space.space_option.window_info;
                dispatch(
                    setSpaceActivatedContent(
                        // space.active_content,
                        spaceWindow.contents[spaceWindow.active_window],
                        spaceWindow.active_window,
                    ),
                );
            }
        } else {
            //에러메시지 표시
            alert('This space does not exist');
            setNotificationStatus({
                open: true,
                success: true,
                successText: '',
                failText: 'There is no visitor information.',
                text: '',
                progress: 0,
            });
            // 버추얼 라우팅 메뉴에 로비 추가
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

    const handleOpenCloseSpaceMessage = type => {
        if (type === types.ACCOUNT_REDUNDANCY) {
            setIsAccountRedundancy(true);
            //소켓 종료
            unsubscribeHubSocket();

            setNotificationStatus({
                open: true,
                success: true,
                successText: '',
                text: 'Redundant account accessed the space, you will be moved to the lobby.',
                progress: 0,
            });

            //로비로 이동
            setTimeout(() => {
                handleMoveToLobby();
            }, 1000);
        } else {
            setIsEndSpace(true);
        }
    };

    const handleTakeControlClick = async () => {
        if (isVideoChapterOpen === true) setIsVideoChapterOpen(false);
        // setIsContentList(true);
        const content = spaceContents.find(element => element.info.id === spaceActiveContent);
        nofityTakeControl();
        if (content) {
            notifyActivateContent(windowInfo.active_window, content.info.id);
        }
    };

    const handleChatClick = () => {
        setIsOpenChat(!isOpenChat);
        if (!isOpenChat) {
            setIsOpenNote(false);
        }
    };

    const handleNoteClick = async () => {
        setIsOpenNote(!isOpenNote);
        if (!isOpenNote) {
            setIsOpenChat(false);
        }
        const newNotes = spaceNotes.data?.filter(element => element.is_read === false);
        if (newNotes && newNotes.length > 0) {
            const notes = newNotes.map(el => el.id);
            const { success, message } = await readNote(notes);
            if (success) {
                dispatch(updateSpaceNoteRead(notes));
            } else {
                console.log('failed to read notes.' + message);
            }
        }
    };

    const handleMoveToLobby = () => {
        //채팅 초기화
        dispatch(resetChat());
        history.push(mainMenus[0].url);
    };

    const handleExitSpace = async () => {
        console.log(`user exiting from space ${space_id}`);
        const { success, message } = await exitSpace(space_id);

        if (success) {
            console.log('exited from space');

            //데이터 상에서 유저 나감 처리
            nofityExitSpace(space_id, currentUser.id);

            dispatch(setAgoraConnectionStatus(null));
            dispatch(resetSpaceActivatedContent());
            dispatch(resetSpace());
            dispatch(resetChat());
        } else {
            console.log('failed to exit from space.' + message);
        }
    };

    const handleEndSpace = async () => {
        // 스페이스 종료 처리
        const { success, message } = await quitSpace(space_id);
        // const { success, message } = await endSpace(space_id);

        if (success) {
            nofityCloseSpace();
        } else {
            console.log('failed to end space.' + message);
        }
    };

    const handleInfoUpdate = async () => {
        //최신 스페이스 정보 가져오기
        const request = await getSpace(spaceInfo.id);
        const { success, space } = request;
        if (success) {
            //결과 상태 업데이트
            dispatch(
                updateSpaceInfo({
                    title: space.title,
                    description: space.description,
                    privacy_level: space.privacy_level,
                    groups: space.groups,
                }),
            );
        } else {
            //에러메시지 표시
        }
    };

    const renderFollowButton = () => {
        let result = [];

        const content = spaceContents.find(element => {
            return element.info.id === spaceActiveContent;
        });
        if (
            content &&
            spaceController !== currentUser.id &&
            (content.info.type === types.IMAGE_TOOL ||
                content.info.type === types.QUICK_CAPTURE_TOOL ||
                content.info.type === types.QUICK_NOTE_TOOL ||
                content.info.type === types.PDF_TOOL)
        ) {
            if (content.is_follow === undefined) {
                dispatch(setSpaceContentIsFollow(content.info.id, true));
            }

            const handleFollowClick = () => {
                dispatch(setSpaceContentIsFollow(content.info.id, !content.is_follow));
            }

            result.push(
                <SideToolButton
                    key={`${content.info.id}-follow_icon`}
                    title="Follow"
                    onClick={handleFollowClick}
                    isActive={content?.is_follow}
                    activeColor={'#FF6565'}
                    icon={<FollowIcon color={content?.is_follow ? '#ffffff' : null} />}
                />,
            );
        }
        return result;
    };

    const handleClickReference = async (metaData) => {
        //대상 컨텐트 id 추출
        const parts = metaData.source.split('/');
        const contentID = parts[parts.length - 2];

        //해당 컨텐트가 열려있는지 확인
        const content = spaceContents.find(element => element.info.content_id === contentID);
        if (!content) {
            //update history with metadata
            history.replace({
                pathname: `/space/view`,
                search: `?space_id=${space_id}&page=${metaData.page}`,
            });
     
            //컨텐트 오픈
            notifyOpenContent(windowInfo.active_window, contentID);
        } else {
            //컨텐트 활성화
            dispatch(setSpaceActivatedContent(content.info.id, windowInfo.active_window));
        }
    

    }

    const renderTagButton = () => {
        let result = [];
        const content = spaceContents.find(element => element.info.id === spaceActiveContent);
        if (
            content?.info?.type === types.VIDEO_TOOL &&
            content?.sub_contents &&
            content?.sub_contents.length > 0
        ) {
            result.push(
                <SideToolButton
                    key={`${content.info.id}-chapter_icon`}
                    title="Video Chapter"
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
        const contentType = spaceContents.find(element => {
            return element?.info?.id === spaceActiveContent;
        })?.info?.type;
        const isBundleContent = contentType === 'bundle' ? true : false;
        return (
            <div
                className={`${
                    !isOpenNote && !isOpenChat
                        ? 'RightSidebarContainer RightSidebarContainerOpen'
                        : 'RightSidebarContainer RightSidebarContainerClose'
                }`}
                style={{
                    width: display === 'mobile' && (isOpenNote || isOpenChat) ? '100%' : null,
                    top: isOpenNote || isOpenChat ? '0px' : '43px',
                }}
            >
                {!isOpenNote && !isNoteCapture && !isOpenChat && (
                    <div className="ControlButtonsContainer">
                        <SideToolButton
                            key={`chat_icon`}
                            onClick={handleChatClick}
                            isActive={isOpenChat}
                            activeColor={'#2D3E60'}
                            icon={<ChatIcon color={isOpenChat ? '#ffffff' : null} />}
                            isNotification={
                                chats.filter(chat => chat.is_read === false).length ? true : false
                            }
                            title={'Chat'}
                        />
                        {
                            <SideToolButton
                                title={'Note'}
                                key={`note_icon`}
                                onClick={handleNoteClick}
                                isActive={isOpenNote}
                                disabled={
                                    spaceContents?.length === 0 &&
                                    (!spaceNotes.data || spaceNotes.data?.length === 0)
                                }
                                activeColor={'#2D3E60'}
                                icon={
                                    <NoteIcon
                                        opacity={
                                            spaceContents?.length === 0 &&
                                            (!spaceNotes.data || spaceNotes.data?.length === 0)
                                                ? '0.6'
                                                : null
                                        }
                                    />
                                }
                                isNotification={
                                    spaceNotes.data?.filter(note => note.is_read === false).length >
                                        0 ||
                                    spaceNotes.data?.some(
                                        note => parseInt(note.thread.count_unread) > 0,
                                    )
                                        ? true
                                        : false
                                }
                            />
                        }
                        {
                            <SideToolButton
                                title="Quick Capture"
                                key={`qc_icon`}
                                onClick={() => {
                                    if (!isQuickCapturing.current) {
                                        handleChangeQuickCapture(true);
                                        isQuickCapturing.current = true;
                                    } else {
                                        console.log(isQuickCapturing.current);
                                    }
                                }}
                                isActive={isQuickCapture}
                                activeColor={'#2D3E60'}
                                disabled={
                                    spaceController !== currentUser?.id ||
                                    spaceContents?.length === 0 || 
                                    !spaceActiveContent ||
                                    isSplitView ||
                                    isQuickCapturing.current === true ||
                                    isBundleContent
                                }
                                icon={
                                    <QuickCaptureIcon
                                        opacity={
                                            spaceController !== currentUser?.id ||
                                            spaceContents?.length === 0 ||
                                            !spaceActiveContent ||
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

                {isOpenChat && (
                    <Chat
                        isDigitalExpertOnlyMode={false}
                        isDisplay={true}
                        onChatClose={handleChatClick}
                        onOpenContent={handleClickReference}
                        isInSpace={true}
                    />
                )}
                {isOpenNote && (
                    <Notes
                        setIsNotes={setIsOpenNote}
                        setNoteImg={setNoteImg}
                        setIsNoteCapture={setIsNoteCapture}
                        // isControl={spaceController === currentUser.id}
                        setNotificationStatus={setNotificationStatus}
                        isSplitView={isSplitView}
                        noteImg={noteImg}
                    />
                )}
            </div>
        );
    };

    const handleChangeQuickCapture = value => {
        dispatch(setSpaceCapturedContent(spaceActiveContent));
        setIsQuickCapture(value);
    };

    const handleContentListOpen = () => {
        setIsContentList(!isContentList);
        if (isVideoChapterOpen) {
            setIsVideoChapterOpen(false);
        }
    };

    const setMuteState = muteMic => {
        //webrtc를 위한 mute 설정
        setIsMute(muteMic);
    };

    const setPlaySoundState = playSound => {
        //webrtc를 위한 play 설정
        setIsPlaySound(playSound);
    };

    return (
        <>
            {currentUser?.id && space_id && (
                <div className="SpaceContainer">
                    {
                        <SpaceHeader
                            onClickSpeakerButton={setPlaySoundState}
                            onClickMicButton={setMuteState}
                            onExitSpace={handleMoveToLobby}
                            onEndSpace={handleEndSpace}
                            onContentListOpen={handleContentListOpen}
                            onTakeControl={handleTakeControlClick}
                            setNotificationStatus={setNotificationStatus}
                            setScreenShareTrack={setScreenShareTrack}
                            isSplitView={isSplitView}
                            isContentList={isContentList}
                            isEndSpace={isEndSpace}
                            onInfoUpdate={handleInfoUpdate}
                        />
                    }

                    {display === 'desktop' && (
                        <ContentList isContentList={isContentList} isSplitView={isSplitView} />
                    )}
                    <div className="ContentsContainer">
                        {/* <img
                            className={ 'DisplayNone'
                            }
                            src={''}
                            alt="default-screen"
                        /> */}
                        {noteImg && <img className={'NoteImage'} src={noteImg} alt="" />}
                        {/* <img
                            className={
                                spaceNotes &&
                                spaceNotes.selected_note &&
                                spaceNotes.selected_note.id &&
                                spaceNotes.selected_note.url
                                    ? 'NoteImage'
                                    : 'DisplayNone'
                            }
                            src={
                                spaceNotes &&
                                spaceNotes.selected_note &&
                                spaceNotes.selected_note.url
                            }
                            alt="default-screen"
                        /> */}

                        <RenderingViewer
                            isNoteViewOpen={
                                spaceNotes &&
                                spaceNotes.selected_note &&
                                spaceNotes.selected_note.id
                            }
                            isQuickCapture={isQuickCapture}
                            isNoteCapture={isNoteCapture}
                            isVideoChapterOpen={isVideoChapterOpen}
                            notificationStatus={notificationStatus}
                            isChat={isOpenChat}
                            isContentList={isContentList}
                            setIsQuickCapture={value => {
                                handleChangeQuickCapture(value);
                                isQuickCapturing.current = false;
                            }}
                            setIsVideoChapterOpen={setIsVideoChapterOpen}
                            setNotificationStatus={setNotificationStatus}
                        />

                        {space_id && (
                            <WebRTC
                                currentUserID={currentUser?.id}
                                isPlaySound={isPlaySound}
                                isMute={isMute}
                                screenShareTrack={screenShareTrack}
                                isAccountRedundancy={isAccountRedundancy}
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
                    <ExitTimer />
                </div>
            )}
        </>
    );
};
export default Space;
