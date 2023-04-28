import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import { useHistory } from 'react-router-dom';
import '../Style/Space.css';
import ContentsSearchModal from './Contents/ContentsSearchModal';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrameButton from '../../Common/Button/BaseFrame';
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
    notifyCloseContent,
    nofityExitSpace,
    nofityCloseSpace,
    notifyActivateContent,
    notifySplitContent,
    notifyRemoveSplitContent,
} from '../socket';
import Chat from './Chat/Chat';
import Notes from './Note';
import InfoNotification from '../../Common/ETC/InfoNotification';
import UserAvatar from '../../Common/ETC/UserAvatar';
import ContentListItem from './Contents/ContentListItem';
import WebRTC from './WebRTC/WebRTC';
import {
    unsubscribeWebRtcSocket,
    leaveWebRtcSokcet,
    testDisconnectWebrtc,
    testReconnectWebrtc,
} from '../webrtcSocket';
import ImageViewer from './Viewer/ImageViewer';
import CamImageViewer from './Viewer/CamImageViewer';
import BundleViewer from './Viewer/BundleViewer';
import SidebarRightIcon from '../../Common/Icon/SidebarRightArrow';
import SidebarLeftIcon from '../../Common/Icon/SidebarLeftArrow';
import ScreenShare from '../../Common/Icon/ScreenShare';
import Cam from '../../Common/Icon/Cam';
import PDFViewer from './Viewer/PDFViewer';
import VideoViewer from './Viewer/VideoViewer/VideoViewer';
import * as types from '../type';
import ChevronRightIcon from '../../Common/Icon/ChevronRight';
import AttendeesModal from './AttendeesModal';
import MessageBox from '../../Common/Modal/MessageBox';
import { v4 as uuid_v4 } from 'uuid';
import { isMobile } from 'react-device-detect';
import NoteIcon from '../../Common/Icon/NoteIcon';
import QuickCaptureIcon from '../../Common/Icon/QuickCapture';
import ChatIcon from '../../Common/Icon/Chat';
import FollowIcon from '../../Common/Icon/Follow';
import CloudIcon from '../../Common/Icon/Cloud';
import SplitViewIcon from '../../Common/Icon/SplitViewIcon';
import SideToolButton from './SideToolButton';
import Bookmark from '../../Common/Icon/Bookmark';
import {
    updateSpaceUser,
    resetSpace,
    resetSpaceActivatedContent,
    updateSpaceLocalDevice,
    setSpace,
    updateSpaceSplitScreen,
    setSpaceContentIsFollow,
    updateSpaceNoteRead,
    setSpaceActivatedContent,
    resetSpaceSelectedNote,
    removeSpaceSplitScreen,
} from '../../../actions';
import SplitViewer from './Viewer/SplitViewer';
import MeatBallsMenu from '../../Common/Icon/MeatBallsMenu';
import ContentIcon from '../../Common/ETC/ContentIcon';

import { Menu, MenuItem, Popover } from '@mui/material';
import { contentTapMenuStyle } from '../Style/SpaceStyle';

const Space = props => {
    let restAPIPingResult = [];
    // const splitContentsRef = React.useRef(null);
    const dispatch = useDispatch();
    const history = useHistory();

    const space = useSelector(state => state.space);
    const split_screen = useSelector(state => state.space?.space_option?.split_screen);
    const currentUser = useSelector(state => state.current_user);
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
    const ref = React.useRef(null);
    const contentListRef = React.useRef(null);
    const activatedContent = space?.activatedContent;
    const [isMute, setIsMute] = React.useState(false);
    const [isSound, setIsSound] = React.useState(true);
    const [isSplitView, setIsSplitView] = React.useState(false);
    const [isContentTabMenu, setIsContentTabMenu] = React.useState(false);
    const [contentTabMenuAnchor, setContentTabMenuAnchor] = React.useState(null);
    const isContentTabMenuOpen = Boolean(contentTabMenuAnchor);
    React.useEffect(() => {
        if (space.space_option?.split_screen) {
            setIsSplitView(true);
        }
    }, [space.space_option]);

    const soundButtonStyle = value => ({
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        height: '45px',
        width: '80px',
        background: value === true ? '#D3F5D0' : '#FFCFD9',
        borderRadius: '20px',
        padding: '0',
        border: 'none',
        cursor: 'pointer',
    });

    React.useEffect(() => {
        setIsMute(space.users.attendees[currentUser.id]?.status.mute);
    }, [currentUser]);

    React.useEffect(() => {
        if (space.users.controller !== currentUser.data.id && isSplitView) {
            setIsContentList(false);
        }
    }, [space.users.controller]);

    React.useEffect(() => {
        dispatch(updateSpaceLocalDevice(true));
        // setIsSound(space.localDevice.speaker);
    }, [space.info?.id]);

    // initialize space
    React.useEffect(() => {
        fetchList(props.space_id);
    }, []);

    // space가 join되었을때 탭닫기, 창나가기를 할때 space 종료 처리 event 추가
    React.useEffect(() => {
        restAPIPingResult = [];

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

    //space socket이 끊겼을때 재 연결 조치
    React.useEffect(() => {
        try {
            if (space && space.id && space.isSpaceSocket === false) {
                if (process.env.REACT_APP_START_TYPE === 'development') {
                    console.log('detect zinnoHUB socket disconnect, trying to reconnect...');
                }
                fetchList(props.space_id);
            }
        } catch (e) {}
    }, [space && space.isSpaceSocket]);

    const handleChapterFrameOpen = () => {
        setIsVideoChapterOpen(!isVideoChapterOpen);
        if (isContentList) {
            setIsContentList(false);
        }
    };
    const [sampleData, setSampleData] = React.useState(null);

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
            // console.log(result.contents);
            const contents = result.contents?.map(content => {
                const { space_content_id, ...spaceContent } = content;
                spaceContent['spaceContentId'] = space_content_id;
                return spaceContent;
            });
            console.log('============', contents);
            result = {
                info: {
                    ...result.info,
                    companyId: result.info.company_id,
                    privacyLevel: result.info.privacy_level,
                },
                users: result.users,
                contents: contents,
                notes: result.notes,
                space_option: result.space_option,
                agora: {
                    ...result.agora,
                    agoraAppid: result.agora.agora_appid,
                    agoraChannelName: result.agora.agora_channel_name,
                },
            };

            delete result.info.company_id;
            delete result.info.privacy_level;
            delete result.agora.agora_appid;
            delete result.agora.agora_channel_name;

            for (let id of Object.keys(result.users.attendees)) {
                result.users.attendees[id] = {
                    ...result.users.attendees[id],
                    info: {
                        firstName: result.users.attendees[id].info.first_name,
                        lastName: result.users.attendees[id].info.last_name,
                        email: result.users.attendees[id].info.email,
                        profileUrl: result.users.attendees[id].info.profile_url,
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

            for (let key in result.contents) {
                result.contents[key] = {
                    ...result.contents[key],
                    info: {
                        ...result.contents[key].info,
                        thumbnailUrl: result.contents[key].info.thumbnail_url,
                    },
                    control: {
                        ...result.contents[key].control,
                        isPlay: result.contents[key].control.is_play,
                    },
                    openBy: result.contents[key].open_by,
                    isActivated: result.contents[key].is_activated,
                    subContents: result.contents[key].sub_contents,
                    isFollow: true,
                }

                if(result.contents[key].control.sync_ratio) {
                    result.contents[key].control.syncRatio = result.contents[key].control.sync_ratio;
                    delete result.contents[key].sync_ratio;
                }
                
                delete result.contents[key].control.is_play;
                delete result.contents[key].open_by;
                delete result.contents[key].is_activated;
                delete result.contents[key].sub_contents;
            }

            for (let key in result.notes) {
                let threads = [];
                for (let thread of result.notes[key].thread.data) {
                    threads.push({
                        id: thread.id,
                        noteItemId: thread.note_item_id,
                        timeCreated: thread.time_created,
                        reply: thread.reply,
                        createBy: {
                            id: thread.create_by.id,
                            firstName: thread.create_by.first_name,
                            lastName: thread.create_by.last_name,
                            profileUrl: thread.create_by.profile_url,
                        },
                        isRead: thread.is_read,
                    });
                }

                result.notes[key] = {
                    ...result.notes[key],
                    timeCreated: result.notes[key].time_created,
                    timeUpdated: result.notes[key].time_updated,
                    isRead: result.notes[key].is_read,
                    openBy: {
                        ...result.notes[key].open_by,
                        profileUrl: result.notes[key].open_by.profile_url,
                    },
                    thread: {
                        ...result.notes[key].thread,
                        count_unread: result.notes[key].thread.count_unread,
                        time_last_thread: result.notes[key].thread.time_last_thread,
                        data: threads,
                    },
                };
                delete result.notes[key].time_created;
                delete result.notes[key].open_by;
                delete result.notes[key].time_updated;
                delete result.notes[key].is_read;
            }

            result.notes = {
                selectedNote: {},
                data: result.notes,
            };

            dispatch(setSpace(result));
            if (contents.length === 0) {
                dispatch(resetSpaceActivatedContent());
            }
            if (result.contents.length > 0 && !result.space_option?.split_screen) {
                dispatch(
                    setSpaceActivatedContent({
                        ...result.contents[result.contents.length - 1],
                        isActivated: true,
                    }),
                );
            }

            // dispatch(resetSpaceActivatedContent());
            subscribeHubSocket(
                dispatch,
                result.info.id,
                currentUser.data.id,
                handleOpenCloseSpaceMessage,
                true,
                handleSetChatData,
            );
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
            history.push(`/space/lobby`);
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
        const content = space.contents.find(element => element.isActivated === true);
        nofityTakeControl();
        if (content) {
            notifyActivateContent(content.info.id);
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
        if (Object.keys(space.users.attendees).length === 0) return;

        try {
            const result = [];

            if (Object.keys(space.users.attendees).indexOf(space.users.controller) >= 0) {
                result.push(
                    <div key={space.users.controller} className="Avatar">
                        <UserAvatar
                            user={{
                                first_name:
                                    space.users.attendees[space.users.controller].info.firstName,
                                last_name:
                                    space.users.attendees[space.users.controller].info.lastName,
                                profile_url:
                                    space.users.attendees[space.users.controller].info.profileUrl,
                            }}
                            size={50}
                            isController={true}
                        />
                    </div>,
                );
            }

            let ncUser = [];
            for (let key in space.users.attendees) {
                if (key !== space.users.controller) {
                    ncUser.push({ ...space.users.attendees[key].info, id: key });
                }
            }

            const ncUserLimit = 4;
            const tmp = ncUser.slice(ncUserLimit - 1);
            const userTitle = tmp.map((t, i) => (
                <div key={i}>{`${t.firstName} ${t.lastName} \n`}</div>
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
                            first_name: ncUser[i].firstName,
                            last_name: ncUser[i].lastName,
                            profile_url: ncUser[i].profileUrl,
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
        const newNotes = space.notes.data?.filter(element => element.isRead === false);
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
        let attendees = space.users.attendees;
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

    const handleContentCloseClick = async content_id => {
        notifyCloseContent(content_id);

        // 화면 분할 중인 콘텐츠를 닫을 때 처리
        if (split_screen) {
            const deletedSplitContent = split_screen.find(splitContent => {
                return content_id === splitContent.id;
            });

            if (deletedSplitContent) {
                setIsSplitView(false);
                // dispatch(removeSpaceSplitScreen());
                if (space.users.controller === currentUser.data.id) {
                    dispatch(setSpaceActivatedContent(space.contents[space.contents.length - 1]));
                }
                notifyRemoveSplitContent();
            }
        }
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
            history.push(`/space/lobby`);
        }
    };

    const handleClearSpace = () => {
        try {
            unsubscribeHubSocket();
            leaveWebRtcSokcet(space.id, currentUser.data.id);
            unsubscribeWebRtcSocket(currentUser.data.id);
            dispatch(resetSpaceActivatedContent());
        } catch (e) {
            console.log('[ERROR] ' + e.message);
            console.log('clearing space failed');
        } finally {
            setIsComponentReset(true);
            history.push(`/space/lobby`);
        }
    };

    const toggleExitModal = () => {
        setIsExit(!isExit);
    };

    const testDisconnect = () => {
        testDisconnectWebrtc();
    };

    const testReconnect = spaceID => {
        testReconnectWebrtc(spaceID);
    };

    const testRestApi = async data => {
        restAPIPingResult = [];
        for (let i = 0; i < 5; i++) {
            const request = await axios.post(
                `/api/test_ping`,
                {
                    id: uuid_v4(),
                    timestamp: new Date().getTime(),
                    data: JSON.stringify(data),
                },
                await checkTokenExpire(),
            );
            const { is_success, result } = request.data;

            if (is_success) {
                let resPingTime = new Date();
                let reqPingTime = new Date(result.timestamp);
                let diffTime = resPingTime.getTime() - reqPingTime.getTime();

                restAPIPingResult.push({
                    id: result.id,
                    interval: diffTime,
                });

                if (restAPIPingResult.length >= 5) {
                    let totalTime = 0;
                    for (let i = 0; i < restAPIPingResult.length; i++) {
                        totalTime += restAPIPingResult[i].interval;
                    }
                    if (process.env.REACT_APP_START_TYPE === 'development') {
                        console.log(
                            'rest api ping time: ' + totalTime / restAPIPingResult.length + 'ms',
                        );
                    }
                }
            }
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
            handleClearSpace();
        }
    };

    const renderNoteScreen = () => {
        if (space.notes.selectedNote && space.notes.selectedNote.id) {
            return <img className="NoteImage" src={space.notes.selectedNote.url} />;
        }
    };

    const renderContents = () => {
        if (!space) return;
        if (!space.contents) return;
        let result = [];

        for (let i = 0; i < space.contents.length; i++) {
            if (!space.contents[i] || !space.contents[i].info || !space.contents[i].info.type)
                return;

            if (
                space.contents[i].info.type === types.IMAGE_TOOL ||
                space.contents[i].info.type === types.QUICK_CAPTURE_TOOL
            ) {
                result.push(
                    <div
                        className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}
                        key={space.contents[i].id}
                    >
                        <ImageViewer
                            content={space.contents[i]}
                            isControl={space.users.controller === currentUser.data.id}
                            isQuickCapture={isQuickCapture}
                            setIsQuickCapture={setIsQuickCapture}
                            isNoteCapture={isNoteCapture}
                            currentUserID={currentUser.data.id}
                            setNotificationStatus={setNotificationStatus}
                            notificationStatus={notificationStatus}
                        />
                    </div>,
                );
            }

            if (space.contents[i].info.type === types.PDF_TOOL) {
                result.push(
                    <div
                        className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}
                        key={space.contents[i].id}
                    >
                        <PDFViewer
                            content={space.contents[i]}
                            isControl={space.users.controller === currentUser.data.id}
                            isQuickCapture={isQuickCapture}
                            setIsQuickCapture={setIsQuickCapture}
                            isNoteCapture={isNoteCapture}
                            currentUserID={currentUser.data.id}
                            setNotificationStatus={setNotificationStatus}
                            notificationStatus={notificationStatus}
                        />
                    </div>,
                );
            }

            if (space.contents[i].info.type === types.VIDEO_TOOL) {
                result.push(
                    <div
                        className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}
                        key={space.contents[i].id}
                    >
                        <VideoViewer
                            content={space.contents[i]}
                            isControl={space.users.controller === currentUser.data.id}
                            isChapterOpen={isVideoChapterOpen}
                            onClickChapterButton={() => setIsVideoChapterOpen(false)}
                            isQuickCapture={isQuickCapture}
                            isNoteCapture={isNoteCapture}
                            setIsQuickCapture={setIsQuickCapture}
                            currentUserID={currentUser.data.id}
                            setNotificationStatus={setNotificationStatus}
                            notificationStatus={notificationStatus}
                        />
                    </div>,
                );
            }
            // if (space.contents[i].info.type === types.AR_CAM_TOOL) {
            //     result.push(
            //         <WebRTC
            //             isMute={isMute}
            //             setNotificationStatus={setNotificationStatus}
            //             currentUserID={currentUser.data.id}
            //             onOpenShareVideoSteam={handleOpenShareVideoSteam}
            //             isShareVideoStream={isShareVideoStream}
            //             isComponentReset={isComponentReset}
            //             isQuickCapture={isQuickCapture}
            //             isNoteCapture={isNoteCapture}
            //             setIsQuickCapture={setIsQuickCapture}
            //             isSound={isSound}
            //             isControl={space.users.controller === currentUser.data.id}
            //         />,
            //     );
            // }

            if (space.contents[i].info.type === types.BUNDLE_TOOL) {
                result.push(
                    <div
                        className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}
                        key={space.contents[i].id}
                    >
                        <BundleViewer
                            content={space.contents[i]}
                            isControl={space.users.controller === currentUser.data.id}
                            spaceID={space.info.id}
                        />
                    </div>,
                );
            }

            // if (
            //     space.contents[i].info.module_name !== 'zinnoGLASS' &&
            //     space.contents[i].info.type === types.AR_CAM_TOOL
            // ) {
            //     result.push(
            //         <div
            //             className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}
            //             key={space.contents[i].id}
            //         >
            //             <CamImageViewer
            //                 content={space.contents[i]}
            //                 isControl={space.users.controller === currentUser.data.id}
            //             />
            //         </div>,
            //     );
            // }
        }

        return result;
    };

    const renderContentContainer = () => {
        const contentOpenButton = (
            <button
                className={
                    'OptionButton ' + (isContentList || isVideoChapterOpen ? 'TextOn' : 'TextOff')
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
        );
        const camOpenButton = (
            <button
                className={
                    'OptionButton ' + (isContentList || isVideoChapterOpen ? 'TextOn' : 'TextOff')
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
                {space.users.controller === currentUser.data.id ? (
                    <div
                        className={
                            isContentList
                                ? 'ContentTopOptionContainer OnList'
                                : 'ContentTopOptionContainer'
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
                                        onClick={handleContentCloseClick}
                                        isControl={space.users.controller === currentUser.data.id}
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

    const renderRightSideToolList = () => {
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
                            onClick={handleChatClick}
                            isActive={isChat}
                            activeColor={'#2D3E60'}
                            icon={<ChatIcon color={isChat ? '#ffffff' : null} />}
                            isNotification={spaceChat.isNew}
                        />
                        {
                            <SideToolButton
                                onClick={handleNoteClick}
                                isActive={isNotes}
                                disabled={
                                    (space.contents?.length === 0 &&
                                        (!space.notes.data || space.notes.data?.length === 0)) ||
                                    isSplitView
                                }
                                activeColor={'#2D3E60'}
                                icon={
                                    <NoteIcon
                                        opacity={
                                            (space.contents?.length === 0 &&
                                                (!space.notes.data ||
                                                    space.notes.data?.length === 0)) ||
                                            isSplitView
                                                ? '0.6'
                                                : null
                                        }
                                    />
                                }
                                isNotification={
                                    space.notes.data?.filter(note => note.isRead === false).length >
                                        0 ||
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
                                onClick={() => setIsQuickCapture(true)}
                                isActive={isQuickCapture}
                                activeColor={'#2D3E60'}
                                disabled={
                                    space.users.controller !== currentUser.data.id ||
                                    space.contents?.length === 0 ||
                                    isSplitView
                                }
                                icon={
                                    <QuickCaptureIcon
                                        opacity={
                                            space.users.controller !== currentUser.data.id ||
                                            space.contents?.length === 0 ||
                                            isSplitView
                                                ? '0.6'
                                                : null
                                        }
                                    />
                                }
                            />
                        }
                        {activatedContent?.isActivated &&
                            space.users.controller !== currentUser.data.id &&
                            (activatedContent.info.type === types.IMAGE_TOOL ||
                                activatedContent.info.type === types.QUICK_CAPTURE_TOOL ||
                                activatedContent.info.type === types.PDF_TOOL) && (
                                <SideToolButton
                                    onClick={() => {
                                        dispatch(
                                            setSpaceContentIsFollow(
                                                activatedContent.info.id,
                                                !activatedContent.isFollow,
                                            ),
                                        );
                                    }}
                                    isActive={activatedContent?.isFollow}
                                    activeColor={'#FF6565'}
                                    icon={
                                        <FollowIcon
                                            color={activatedContent?.isFollow ? '#ffffff' : null}
                                        />
                                    }
                                />
                            )}
                        {activatedContent?.subContents &&
                            activatedContent?.subContents.length > 0 && (
                                <SideToolButton
                                    onClick={e => {
                                        handleChapterFrameOpen();
                                        e.stopPropagation();
                                    }}
                                    isActive={isVideoChapterOpen}
                                    activeColor={'#3E7BFA'}
                                    icon={
                                        <Bookmark color={isVideoChapterOpen ? '#ffffff' : null} />
                                    }
                                />
                            )}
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
                        isControl={space.users.controller === currentUser.data.id}
                        setNotificationStatus={setNotificationStatus}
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
                        sampleData={sampleData}
                    />
                ) : null}
            </>
        );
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

    const handleSplitView = content => {
        setIsContentTabMenu(false);
        setIsSplitView(!isSplitView);

        const split_screen = [
            { id: content.info.id, screen_ratio: 0.5, type: content.info.type },
            { id: null, screen_ratio: 0.5, type: null },
        ];

        dispatch(resetSpaceActivatedContent());
        if (space.users.controller === currentUser.data.id) {
            notifySplitContent(JSON.stringify(split_screen));
            dispatch(updateSpaceSplitScreen(split_screen));
        }
    };

    return (
        <>
            {space && space !== {} && (
                <div className="SpaceContainer">
                    <div className="TopBarContainer">
                        <div className="LeftContainer">
                            <button
                                className={'SideButton ' + (isContentList ? 'SideButtonOn' : '')}
                                onClick={handleContentListOpen}
                                disabled={
                                    isSplitView && space.users.controller !== currentUser.data.id
                                }
                            >
                                {isContentList ? (
                                    <SidebarLeftIcon size={32} color={'#2D3E60'} />
                                ) : (
                                    <SidebarRightIcon size={32} color={'#2D3E60'} />
                                )}
                            </button>
                            <div className="SpaceInfoBox">
                                <StyledTooltipItem
                                    value={space.info.title}
                                    className="ButtonText1 SpaceTitle "
                                />
                                <button
                                    className="Body2 AttendeesButton"
                                    onClick={() => setIsAttendeesModal(!isAttendeesModal)}
                                >
                                    {space.users.attendees &&
                                        (Object.keys(space.users.attendees).length === 1
                                            ? '1 Participant'
                                            : `${
                                                  Object.keys(space.users.attendees).length
                                              } Participants`)}
                                    <ChevronRightIcon size={16} color="#4C4C4C" />
                                </button>
                            </div>
                        </div>
                        <div className="RightContainer">
                            <button
                                className="SpaceControlButton"
                                onClick={handleTakeControlClick}
                                disabled={space.users.controller === currentUser.data.id}
                            >
                                <span className="ButtonText2">Control</span>
                            </button>
                            <div className="AvatarList">{space && renderAvatar(space)}</div>
                            <div className="SoundContainer">
                                <button
                                    style={soundButtonStyle(isSound)}
                                    onClick={() => {
                                        dispatch(updateSpaceLocalDevice(!isSound));
                                        setIsSound(!isSound);
                                    }}
                                >
                                    <span className="SoundIcon">
                                        {isSound ? (
                                            <Speaker color="#49D63D" size={24} />
                                        ) : (
                                            <SpeakerDisabled color="#FF0000" size={24} />
                                        )}
                                    </span>
                                </button>
                                <button
                                    style={soundButtonStyle(!isMute)}
                                    onClick={() => handleMicClick(!isMute)}
                                >
                                    <span className="SoundIcon">
                                        {!isMute ? (
                                            <Microphone color="#49D63D" size={24} />
                                        ) : (
                                            <MicrophoneDisabled color="#FF0000" size={24} />
                                        )}
                                    </span>
                                </button>
                            </div>
                            <div className="ExitContainer">
                                {process.env.REACT_APP_START_TYPE === 'development' && (
                                    <BaseFrameButton
                                        onClick={() => testRestApi(sampleData)}
                                        icon={null}
                                        isOutlined={false}
                                        isLoading={false}
                                        width="3.688rem"
                                        height="1.875rem"
                                        baseColor={ColorTypes.PEN_COLOR_GREEN}
                                        title="RestAPI Ping"
                                        fontSize="10px"
                                    />
                                )}
                                {process.env.REACT_APP_START_TYPE === 'development' && (
                                    <BaseFrameButton
                                        onClick={testDisconnect}
                                        icon={null}
                                        isOutlined={false}
                                        isLoading={false}
                                        width="3.688rem"
                                        height="1.875rem"
                                        baseColor={ColorTypes.PEN_COLOR_GREEN}
                                        title="Disconnect"
                                        fontSize="10px"
                                    />
                                )}
                                {process.env.REACT_APP_START_TYPE === 'development' && (
                                    <BaseFrameButton
                                        onClick={() => {
                                            testReconnect(space.id);
                                        }}
                                        icon={null}
                                        isOutlined={false}
                                        isLoading={false}
                                        width="3.688rem"
                                        height="1.875rem"
                                        baseColor={ColorTypes.PEN_COLOR_GREEN}
                                        title="Reconnect"
                                        fontSize="10px"
                                    />
                                )}
                                <Leave
                                    onClick={toggleExitModal}
                                    BGColor={'#F2F2F2'}
                                    iconColor={'#4C4C4C'}
                                    hoverIconColor={'#FFFFFF'}
                                    hoverBGColor={'#E12046'}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="ContentsContainer">
                        {renderContentContainer()}
                        <div ref={ref} className="ContentsScreen">
                            {space.activatedContent &&
                                (!space.activatedContent.info ||
                                    !space.activatedContent.info.id ||
                                    space.activatedContent.info.id === null) && (
                                    <>
                                        <img
                                            alt="temp-screen"
                                            id="EmptyScreen"
                                            src="/icon/EmptySpace.png"
                                        />
                                        {renderNoteScreen()}
                                    </>
                                )}
                            <div
                                className="Contents"
                                style={{
                                    display:
                                        space && space.contents && space.contents.length > 0
                                            ? 'flex'
                                            : 'none',
                                }}
                            >
                                {isSplitView ? (
                                    <SplitViewer
                                        isControl={space.users.controller === currentUser.data.id}
                                        setIsSplitView={setIsSplitView}
                                        isSplitView={isSplitView}
                                        isFollow={activatedContent?.isFollow}
                                        isChapterOpen={isVideoChapterOpen}
                                        setIsVideoChapterOpen={setIsVideoChapterOpen}
                                        setNotificationStatus={setNotificationStatus}
                                        notificationStatus={notificationStatus}
                                    />
                                ) : (
                                    <>
                                        <div className="ContentTab">
                                            {space.users.controller === currentUser.data.id ? (
                                                <div
                                                    className={`ContentTabButton ${
                                                        isContentTabMenu ? 'ContentTabMenuOn' : null
                                                    }`}
                                                    onMouseDown={e => {
                                                        setContentTabMenuAnchor(e.currentTarget);
                                                    }}
                                                >
                                                    <MeatBallsMenu color="#E6E6E6" />
                                                </div>
                                            ) : (
                                                <div style={{ height: '24px' }}></div>
                                            )}
                                            {space.contents.length !== 0 ? (
                                                <span className="Body2 ContentTabTitle">
                                                    <ContentIcon
                                                        type={space.activatedContent?.info.type}
                                                        size={24}
                                                    />
                                                    {/* {space.activatedContent.info.type === 'camera'
                                                        ? `${space.activatedContent.openBy.name}'s Cam`
                                                        : space.activatedContent.info.type ===
                                                          'screen_share'
                                                        ? `${space.activatedContent.openBy.name}'s Screen`
                                                        : space.activatedContent.info?.title} */}
                                                    {types.CONTENT_TITLE(space.activatedContent)}
                                                </span>
                                            ) : null}

                                            <Popover
                                                open={isContentTabMenuOpen}
                                                anchorEl={contentTabMenuAnchor}
                                                PaperProps={{
                                                    sx: contentTapMenuStyle,
                                                }}
                                                onClose={() => {
                                                    setContentTabMenuAnchor(null);
                                                }}
                                                anchorOrigin={{
                                                    vertical: 'bottom',
                                                    horizontal: 'center',
                                                }}
                                                transformOrigin={{
                                                    vertical: 'top',
                                                    horizontal: 'center',
                                                }}
                                            >
                                                <div
                                                    className="ContentTabMenuButton"
                                                    onClick={() => {
                                                        handleSplitView(space.activatedContent);
                                                        setContentTabMenuAnchor(null);
                                                    }}
                                                >
                                                    <SplitViewIcon />
                                                    <span className="Body1">Split view</span>
                                                </div>
                                            </Popover>
                                        </div>
                                        {renderContents()}
                                    </>
                                )}
                                {renderNoteScreen()}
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
                                        setIsQuickCapture={setIsQuickCapture}
                                        isSound={isSound}
                                        isControl={space.users.controller === currentUser.data.id}
                                        isSplitView={isSplitView}
                                    />
                                )}
                            </div>
                        </div>
                        {renderModal()}
                        {renderRightSideToolList()}
                    </div>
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
            )}
            <MessageBox
                title="End Space"
                description="The Master has ended this space. Please return to the lobby."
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
            {space.users.controller !== currentUser.data.id && (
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
            {space.users.controller === currentUser.data.id && (
                <MessageBox
                    title="End Space"
                    description="Would you like to end the space? If you don’t want, you can just leave the space."
                    buttonText1="End"
                    buttonText2="Leave"
                    isOpen={isExit}
                    buttonCount={3}
                    onClick1={handleEndSpace}
                    onClick2={() => {
                        handleExitSpace();
                    }}
                    onCancel={toggleExitModal}
                />
            )}
        </>
    );
};

export default Space;
