import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import { useHistory } from 'react-router-dom';
import '../Style/Space.css';
import ContentsSearchModal from './Contents/ContentsSearchModal';
import Leave from '../../Common/Button/Leave';
import Microphone from '../../Common/Icon/Microphone';
import MicrophoneDisabled from '../../Common/Icon/MicrophoneDisabled';
import Speaker from '../../Common/Icon/Speaker2';
import SpeakerDisabled from '../../Common/Icon/SpeakerDisabled';
import { StyledToolTip } from '../../Common/Style/CommonComponentStyle';
import StyledTooltipItem from '../../Common/ETC/StyledTooltipItem';
import {
    subscribeHubSocket,
    unsubscribeHubSocket,
    nofityTakeControl,
    nofityExitSpace,
    nofityCloseSpace,
    notifyActivateContent,
} from '../socket';
import Chat from './Chat/Chat';
import Notes from './Note';
import InfoNotification from '../../Common/ETC/InfoNotification';
import UserAvatar from '../../Common/ETC/UserAvatar';
import ContentListItem from './Contents/ContentListItem';
import WebRTC from './WebRTC/WebRTC';
import SidebarRightIcon from '../../Common/Icon/SidebarRightArrow';
import SidebarLeftIcon from '../../Common/Icon/SidebarLeftArrow';
import ScreenShare from '../../Common/Icon/ScreenShare';
import Cam from '../../Common/Icon/Cam';
import * as types from '../type';
import ChevronRightIcon from '../../Common/Icon/ChevronRight';
import AttendeesModal from './AttendeesModal';
import MessageBox from '../../Common/Modal/MessageBox';
import { isMobile } from 'react-device-detect';
import NoteIcon from '../../Common/Icon/NoteIcon';
import QuickCaptureIcon from '../../Common/Icon/QuickCapture';
import ChatIcon from '../../Common/Icon/Chat';
import FollowIcon from '../../Common/Icon/Follow';
import CloudIcon from '../../Common/Icon/Cloud';
import SideToolButton from './SideToolButton';
import Bookmark from '../../Common/Icon/Bookmark';
import {
    updateSpaceUser,
    resetSpace,
    resetSpaceActivatedContent,
    updateSpaceLocalDevice,
    setSpace,
    setSpaceContentIsFollow,
    updateSpaceNoteRead,
    setSpaceActivatedContent,
    resetSpaceSelectedNote,
    setSpaceLocalDevice,
} from '../../../actions';
import RenderingViewer from './Viewer/RenderingViewer';
import MoreVert from '@mui/icons-material/MoreVert';
import { settingButtonStyle } from '../Style/SpaceStyle';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import InputSettingModal from './InputSettingModal';
import ExportReportModal from './ExportReportModal';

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
    const [isExit, setIsExit] = React.useState(false);
    const [isComponentReset, setIsComponentReset] = React.useState(false);
    const [isChat, setIsChat] = React.useState(false);
    const [isQuickCapture, setIsQuickCapture] = React.useState(false);
    const [isNoteCapture, setisNoteCapture] = React.useState(false);
    const [isNotes, setIsNotes] = React.useState(false);
    const [isEndSpace, setIsEndSpace] = React.useState(false);
    const [spaceAccessErrorModal, setSpaceAccessErrorModal] = React.useState({
        isOpen: false,
        title: '',
        description: '',
    });
    const [isShareVideoStream, setIsShareVideoStream] = React.useState(false);
    const [isAttendeesModal, setIsAttendeesModal] = React.useState(false);
    const [isOpenContentSearch, setIsOpenContentSearch] = React.useState(false);
    const [isInputSettingsOpen, setIsInputSettingsOpen] = React.useState(false);
    const [isExportReportModal, setIsExportReportModal] = React.useState(false);
    const [isContentList, setIsContentList] = React.useState(false);
    const [isVideoChapterOpen, setIsVideoChapterOpen] = React.useState(false);
    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });
    const [isMute, setIsMute] = React.useState(false);
    const [isSound, setIsSound] = React.useState(true);
    const [isSplitView, setIsSplitView] = React.useState(false);
    const [isEndConfirmOpen, setIsEndConfirmOpen] = React.useState(false);
    // const [videoDevices, setVideoDevices] = React.useState([]) 
    const [selectedVideoDevice, setSelectedVideoDevice] = React.useState(null)
    const [audioDevices, setAudioDevices] = React.useState([]) 

    const contentListRef = React.useRef(null);
    const isQuickCapturing = React.useRef(null);


    // React.useEffect(async() => {
    //     await navigator.mediaDevices.enumerateDevices()
    //     .then(function(devices) {
    //         const videoDeviceList = [];
    //         const audioDeviceList = [];
    //       console.log(devices);
    //       devices.forEach(device => {
    //         if(device.kind === 'videoinput'){
    //             videoDeviceList.push({name: device.label, type: device.deviceId})
    //         }
            
    //       })
    //       setVideoDevices(videoDeviceList);
    //     })
    // }, []);
    
    React.useEffect(() => {
        if (!space.info.id) fetchList(props.space_id);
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
        dispatch(setSpaceLocalDevice({deviceType:'speaker', data:true}));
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

    const fetchList = async spaceId => {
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
                const spaceWindow = result.space_option.window_info
                    dispatch(setSpaceActivatedContent(spaceWindow.contents[spaceWindow.active_window],spaceWindow.active_window));
                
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
        handleExitSpace();
    };

    const handleOpenShareVideoSteam = isOpen => {
        setIsShareVideoStream(isOpen);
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

    const handleContentOpen = () => {
        let result = isOpenContentSearch;
        if (result) {
            result = false;
        } else {
            result = true;
        }
        setIsOpenContentSearch(result);
    };

    const renderAvatar = space => {
        if (Object.keys(space.attendees).length === 0) return;

        try {
            const result = [];

            if (space && Object.keys(space.attendees).indexOf(space.controller) >= 0) {
                result.push(
                    <div key={space.controller} className="Avatar">
                        <UserAvatar
                            user={{
                                first_name: space.attendees[space.controller].info.first_name,
                                last_name: space.attendees[space.controller].info.last_name,
                                profile_url: space.attendees[space.controller].info.profile_url,
                            }}
                            size={50}
                            isController={true}
                        />
                    </div>,
                );
            }

            let ncUser = [];
            for (let key in space.attendees) {
                if (key !== space.controller) {
                    ncUser.push({ ...space.attendees[key].info, id: key });
                }
            }

            const ncUserLimit = 4;
            const tmp = ncUser.slice(ncUserLimit - 1);
            const userTitle = tmp.map((t, i) => (
                <div key={i}>{`${t.first_name} ${t.last_name} \n`}</div>
            ));

            for (let i = 0; i < ncUser.length; i++) {
                if (i === ncUserLimit - 1 && ncUser.length > ncUserLimit) {
                    result.push(
                        <div key={ncUser[i].id}>
                            <StyledToolTip title={userTitle} arrow>
                                <div className="CountAvatar">
                                    <label className="Body1">
                                        +{ncUser.length - (ncUserLimit - 1)}
                                    </label>
                                </div>
                            </StyledToolTip>
                        </div>,
                    );
                    return result;
                }

                let tempAvatar = (
                    <UserAvatar
                        user={{
                            first_name: ncUser[i].first_name,
                            last_name: ncUser[i].last_name,
                            profile_url: ncUser[i].profile_url,
                        }}
                        size={50}
                    />
                );

                tempAvatar = (
                    <div key={ncUser[i].id} className="Avatar">
                        {tempAvatar}
                    </div>
                );

                result.push(tempAvatar);
            }
            return result;
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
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

    const handleMicClick = value => {
        let attendees = space.attendees;
        let user = {
            [currentUser.data.id]: {
                ...attendees[currentUser.data.id],
                status: {
                    ...attendees[currentUser.data.id].status,
                    mute: value,
                },
            },
        };
        dispatch(updateSpaceUser(user));
        setIsMute(value);
    };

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
            setIsComponentReset(true);
            nofityExitSpace(space.info.id, currentUser.data.id);
            dispatch(resetSpaceActivatedContent());
            history.push(mainMenus[0].url);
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

    const toggleExitModal = () => {
        setIsExit(!isExit);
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
            handleClearSpace();
        }
    };

    const handleVideoSelect = (deviceInfo) => {
        setSelectedVideoDevice(deviceInfo)
    }

    const renderContentContainer = () => {
        const contentOpenButton = (
            <StyledToolTip title={'Open Content'} arrow>
                <button
                    className={
                        'OptionButton ' +
                        (isContentList || isVideoChapterOpen ? 'TextOn' : 'TextOff')
                    }
                    onClick={() => {
                        handleContentOpen();
                        dispatch(resetSpaceSelectedNote());
                    }}
                >
                    <CloudIcon size={24} color={'#000000'} />
                    {isContentList || isVideoChapterOpen ? (
                        <label className="Caption1">Open Content</label>
                    ) : null}
                </button>
            </StyledToolTip>
        );
        const camOpenButton = (
            <StyledToolTip title={'Screen Share'} arrow>
                <button
                    className={
                        'OptionButton ' +
                        (isContentList || isVideoChapterOpen ? 'TextOn' : 'TextOff')
                    }
                    onClick={() => {
                        requestPermissionSafari();
                        handleOpenShareVideoSteam(true);
                        dispatch(resetSpaceSelectedNote());
                    }}
                >
                    {isMobile ? (
                        <>
                            <Cam size={24} color={'#000000'} />
                            {isContentList || isVideoChapterOpen ? (
                                <label className="Caption1">Camera</label>
                            ) : null}
                        </>
                    ) : (
                        <>
                            <ScreenShare size={24} color={'#000000'} />
                            {isContentList || isVideoChapterOpen ? (
                                <label className="Caption1">Screen Share</label>
                            ) : null}
                        </>
                    )}
                </button>
            </StyledToolTip>
        );
        let result = [];
        result.push(
            <div
                className={
                    isContentList
                        ? 'ContentLeftOptionContainer ContainerOn'
                        : 'ContentLeftOptionContainer ContainerOff'
                }
                key={space.info.id}
            >
                {space.controller === currentUser.data.id ? (
                    <div
                        className={
                            isContentList || isVideoChapterOpen
                                ? 'ContentTopOptionContainer OnList'
                                : 'ContentTopOptionContainer OffList'
                        }
                    >
                        {contentOpenButton}
                        <div
                            className={
                                isContentList || isVideoChapterOpen
                                    ? 'SeparationOn'
                                    : 'SeparationOff'
                            }
                        />

                        {camOpenButton}
                    </div>
                ) : null}
                {isContentList && (
                    <div
                        className="ContentListBox"
                        ref={contentListRef}
                        onClick={() => {
                            dispatch(resetSpaceSelectedNote());
                        }}
                    >
                        {space &&
                            space.contents.length !== 0 &&
                            space.contents.map(element => {
                                if (!element?.info) return;
                                return (
                                    <ContentListItem
                                        key={element.info.id}
                                        content={element}
                                        isControl={space.controller === currentUser.data.id}
                                        isSplitView={isSplitView}
                                     
                                    />
                                );
                            })}
                    </div>
                )}
            </div>,
        );
        return result;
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

    const renderModal = () => {
        if (!space) return;
        return (
            <>
                {isOpenContentSearch ? (
                    <ContentsSearchModal
                        isOpen={isOpenContentSearch}
                        onClose={handleContentOpen}
                        spaceID={space.id}
                    />
                ) : null}
                {isAttendeesModal ? (
                    <AttendeesModal
                        isOpen={isAttendeesModal}
                        space={space}
                        onClose={() => setIsAttendeesModal(!isAttendeesModal)}
                        setNotificationStatus={setNotificationStatus}
                    />
                ) : null}
                {isInputSettingsOpen ? (
                    <InputSettingModal
                        isOpen={isInputSettingsOpen}
                        onClose={() => setIsInputSettingsOpen(false)}
                        onCameraSelect={handleVideoSelect}
               
                    />
                ) : null}
                {isExportReportModal ? (
                    <ExportReportModal
                        isOpen={isExportReportModal}
                        onClose={() => setIsExportReportModal(false)}               
                    />
                ) : null}
            </>
        );
    };

    const handleChangeQuickcapture = value => {
        setIsQuickCapture(value);
    };

    /** Safari가 13+ 버전 이상인지 체크 **/
    const isSafariOver13 =
        window.DeviceOrientationEvent !== undefined &&
        typeof window.DeviceOrientationEvent.requestPermission === 'function';

    const requestPermissionSafari = () => {
        if (isSafariOver13) {
            window.DeviceMotionEvent.requestPermission()
                .then(state => {
                    if (state === 'granted') {
                        /** 모션 이벤트 권한 허용을 눌렀을때 **/
                        window.addEventListener('devicemotion', () => {});
                    } else if (state === 'denied') {
                        /** 모션 이벤트 권한 취소를 눌렀을때 **/
                        /** Safari 브라우저를 종료하고 다시 접속하도록 유도하는 UX 화면 필요 **/
                    }
                })
                .catch(e => {
                    console.error(e);
                });
        } else {
            window.addEventListener('devicemotion', () => {});
        }
    };

    const handleContentListOpen = () => {
        setIsContentList(!isContentList);
        if (isVideoChapterOpen) {
            setIsVideoChapterOpen(false);
        }
    };

    const handleInputSettingsOpen =() => {
        setIsInputSettingsOpen(true)
    }
    const handleExportReportOpen =() => {
        setIsExportReportModal(true)
    }
 
    const renderMoreOption = () => {
        let result = [];
        result.push({
            title: <span className="Body1">Input Setting</span>,
            onClick: handleInputSettingsOpen,
        });
        result.push({
            title: <span className="Body1">Report</span>,
            onClick: handleExportReportOpen,
        });



        return result;
    };

    return (
        <>
            {space && (
                <div className="SpaceContainer">
                    <div className="TopBarContainer">
                        <div className="LeftContainer">
                            <StyledToolTip title="Content List" arrow>
                                <button
                                    className={
                                        'SideButton ' + (isContentList ? 'SideButtonOn' : '')
                                    }
                                    onClick={handleContentListOpen}
                                    disabled={
                                        isSplitView && space.controller !== currentUser.data.id
                                    }
                                >
                                    {isContentList ? (
                                        <SidebarLeftIcon size={32} color={'#2D3E60'} />
                                    ) : (
                                        <SidebarRightIcon size={32} color={'#2D3E60'} />
                                    )}
                                </button>
                            </StyledToolTip>

                            <div className="SpaceInfoBox">
                                <StyledTooltipItem
                                    value={space.info.title}
                                    className="ButtonText1 SpaceTitle "
                                />
                                <StyledToolTip title={'Participants'} arrow>
                                    <button
                                        className="Body2 AttendeesButton"
                                        onClick={() => setIsAttendeesModal(!isAttendeesModal)}
                                    >
                                        {space.attendees &&
                                            (Object.keys(space.attendees).length === 1
                                                ? '1 Participant'
                                                : `${
                                                      Object.keys(space.attendees).length
                                                  } Participants`)}
                                        <ChevronRightIcon size={16} color="#4C4C4C" />
                                    </button>
                                </StyledToolTip>
                            </div>
                        </div>
                        <div className="RightContainer">
                            <StyledToolTip title="Control" arrow>
                                <button
                                    className="SpaceControlButton"
                                    onClick={handleTakeControlClick}
                                    disabled={space.controller === currentUser.data.id}
                                >
                                    <span className="ButtonText2">Control</span>
                                </button>
                            </StyledToolTip>

                            <div className="AvatarList">{space && renderAvatar(space)}</div>
                            <div className="SettingContainer">
                                <StyledToolTip title="Speaker" arrow>
                                    <button
                                        className={`SpaceSettingButton ${isSound ? '' : 'SpaceSettingButtonDisabled'}`}
                                        // style={settingButtonStyle(isSound)}
                                        onClick={() => {
                                            // dispatch(updateSpaceLocalDevice(!isSound));
                                            dispatch(setSpaceLocalDevice({deviceType:'speaker', data:!isSound}));
                                            setIsSound(!isSound);
                                        }}
                                    >
                                        <span className="SoundIcon">
                                            {isSound ? (
                                                <Speaker color="#4c4c4c" size={24} />
                                            ) : (
                                                <SpeakerDisabled color="#ea3423" size={24} />
                                            )}
                                        </span>
                                    </button>
                                </StyledToolTip>
                                <StyledToolTip title="Mic" arrow>
                                    <button
                                    className={`SpaceSettingButton ${isMute ? 'SpaceSettingButtonDisabled' : ''}`}
                                        onClick={() => handleMicClick(!isMute)}
                                    >
                                        <span className="SoundIcon">
                                            {!isMute ? (
                                                <Microphone color="#4c4c4c" size={24} />
                                            ) : (
                                                <MicrophoneDisabled color="#ea3423" size={24} />
                                            )}
                                        </span>
                                    </button>
                                </StyledToolTip>
                  
                                    {/* <button
                                         className={`SpaceSettingButton`}
                                        // onClick={() => handleMicClick(!isMute)}
                                    >
                                        <span className="SoundIcon">
                                            {<MoreVert/>}
                                        </span>
                                    </button> */}
                                    <div      className={`SpaceSettingButton`}>
                                       <MoreOptionDropDown
                                       margin={'12px'}
                            onMoreOptionClick={() =>{}}
                            childNodes={renderMoreOption()}
                            disableButtonRipple={true}
                        />

                                    </div>
     
                                {/* <MoreOptionDropDown
                            // onMoreOptionClick={() => handleClickMoreOption(groupDetail.id)}
                            childNodes={renderMoreOption()}
                        /> */}
                            </div>
                            <StyledToolTip title={'Exit'} arrow>
                                <div className="ExitContainer">
                                    <Leave
                                        onClick={toggleExitModal}
                                        BGColor={'#F2F2F2'}
                                        iconColor={'#4C4C4C'}
                                        hoverIconColor={'#FFFFFF'}
                                        hoverBGColor={'#E12046'}
                                    />
                                </div>
                            </StyledToolTip>
                        </div>
                    </div>

                    <div className="ContentsContainer">
                        {renderContentContainer()}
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
                            handleOpenShareVideoSteam={handleOpenShareVideoSteam}
                            setNotificationStatus={setNotificationStatus}
                            
                        />
          
                        {space && space.info.id && (
                            <WebRTC
                                isMute={isMute}
                                setNotificationStatus={setNotificationStatus}
                                currentUserID={currentUser.data.id}
                                onOpenShareVideoSteam={handleOpenShareVideoSteam}
                                isShareVideoStream={isShareVideoStream}
                                isComponentReset={isComponentReset}
                                isQuickCapture={isQuickCapture}
                                isNoteCapture={isNoteCapture}
                                isSound={isSound}
                                isControl={space.controller === currentUser.data.id}
                                isSplitView={isSplitView}
                                selectedVideoDevice={selectedVideoDevice}
                            />
                        )}
                        {renderModal()}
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
            <MessageBox
                title="Space Ended"
                description="The space was terminated by the owner. You will be moved to the lobby"
                isOpen={isEndSpace}
                onClick={() => {
                    handleExitSpace();
                }}
            />
            <MessageBox
                title={spaceAccessErrorModal.title}
                description={spaceAccessErrorModal.description}
                isOpen={spaceAccessErrorModal.isOpen}
                onClick={() => {
                    handleExitSpace();
                }}
            />
            {space.controller !== currentUser.data.id && (
                <MessageBox
                    title="Leave Space"
                    description="Would you like to leave the space?"
                    buttonText1="Leave"
                    isOpen={isExit}
                    buttonCount={2}
                    onClick={() => {
                        handleExitSpace();
                    }}
                    onCancel={toggleExitModal}
                />
            )}
            {space.controller === currentUser.data.id && (
                <MessageBox
                    title="End Space"
                    description="Would you like to end the space? If you don’t want, you can just leave the space."
                    buttonText1="End"
                    buttonText2="Leave"
                    isOpen={isExit}
                    buttonCount={3}
                    onClick1={() => setIsEndConfirmOpen(true)}
                    onClick2={() => {
                        handleExitSpace();
                    }}
                    onCancel={toggleExitModal}
                />
            )}
            <MessageBox
                isOpen={isEndConfirmOpen}
                title="Notice"
                description="This will end the space for everyone. Are you sure?"
                buttonCount={2}
                onCancel={() => setIsEndConfirmOpen(false)}
                onClick={handleEndSpace}
                buttonText1="OK"
            />
            {/* {videoDevices.length !== 0 ? <div style={{display:'flex', flexDirection:'column'}}>
                <span onClick={()=>{setSelectedVideoDevice(videoDevices[0].deviceId)}}>{videoDevices[0].label}</span>
                <span onClick={()=>{setSelectedVideoDevice(videoDevices[1].deviceId)}}>{videoDevices[1].label}</span>
               </div>: null}  */}
        </>
    );
};
export default Space;
