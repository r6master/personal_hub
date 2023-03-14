import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import {
    confirmSpaceChat,
    resetSpace,
    resetSpaceChat,
    setWebRTCOption,
    resetWebRTCOption,
    resetSpaceUsers,
    updateSpaceContent,
} from '../../../actions';
import { useHistory } from 'react-router-dom';
import '../Style/Space.css';
import ContentsSearchModal from './Contents/ContentsSearchModal';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrameButton from '../../Common/Button/BaseFrame';
import SoundButton from '../../Common/Button/Sound';
import MicButton from '../../Common/Button/Mic';
import AddUsersButton from '../../Common/Button/AddUsers';
import ChatButton from '../../Common/Button/Chat';
import {
    subscribeHubSocket,
    unsubscribeHubSocket,
    joinHubSocket,
    testPingSocket,
    takeControl,
    closeContent,
    exitSpace,
    closeSpace,
    openScreenShare,
} from '../socket';
import Chat from './Chat/Chat';
import MembersModal from './Memebers/MembersModal';
import Notification from '../../Common/ETC/Notification';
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

import PDFViewer from './Viewer/PDFViewer';
import RemoveCamViewer from './Viewer/RemoteCamViewer';
import VideoViewer from './Viewer/VideoViewer/VideoViewer';
import * as types from '../type';
import ChevronRightIcon from '../../Common/Icon/ChevronRight';
import AttendeesModal from './AttendeesModal';
import MessageBox from '../../Common/Modal/MessageBox';
import Memo from './Memo';
import { v4 as uuid_v4 } from 'uuid';
import { isMobile } from 'react-device-detect';
import EditIcon from '../../Common/Icon/Edit';
import NoteIcon from '../../Common/Icon/NoteIcon';
import ChatIcon from '../../Common/Icon/Chat';
import FollowIcon from '../../Common/Icon/Follow';
import UnFollowIcon from '../../Common/Icon/UnFollow';
import SiderbarIcon from '../../Common/Icon/Siderbar';
import CloudIcon from '../../Common/Icon/Cloud';
import ChevronDownIcon from '../../Common/Icon/ChevronDown';
import SideToolButton from './SideToolButton';
import Bookmark from '../../Common/Icon/Bookmark';

const Space = props => {
    let restAPIPingResult = [];

    const dispatch = useDispatch();
    const history = useHistory();
    const space = useSelector(state => state.spaces.space);
    const contentControl = useSelector(state => state.content_control.control);
    const webRTCUsers = useSelector(state => state.spaces.webRTCUsers);
    const spaceChat = useSelector(state => state.spaces.space_chat);
    const pendingTransactions = useSelector(state => state.spaces.pendingTransactions);
    const currentUser = useSelector(state => state.current_user);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const [isExit, setIsExit] = React.useState(false);
    const [isComponentReset, setIsComponentRest] = React.useState(false);
    const [isFollow, setIsFollow] = React.useState(true);
    const [isChat, setIsChat] = React.useState(false);
    const [isMember, setIsMember] = React.useState(false);
    const [isEndSpace, setIsEndSpace] = React.useState(false);
    const [spaceAccessErrorModal, setSpaceAccessErrorModal] = React.useState({
        isOpen: false,
        title: '',
        description: '',
    });
    const [isContents, setIsContents] = React.useState(false);
    const [isMemo, setIsMemo] = React.useState(false);
    const [isShareVideoStream, setIsShareVideoStream] = React.useState(false);
    const [content, setContent] = React.useState(null);
    const [isAttendeesModal, setIsAttendeesModal] = React.useState(false);
    const [isOpenContentSearch, setIsOpenContentSearch] = React.useState(false);
    const [isControl, setIsControl] = React.useState(false);
    const [isContentOption, setIsContentOption] = React.useState(false);
    const [isContentList, setIsContentList] = React.useState(false);
    const [isVideoChapterOpen, setIsVideoChapterOpen] = React.useState(false);
    const [camViewer2DButton, setCamViewer2DButton] = React.useState({});
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const ref = React.useRef(null);
    const optionContainerRef = React.useRef(null);

    React.useEffect(() => {
        if (contentControl.mode === 'timeline' && contentControl.data.state === 'play') {
            setIsMemo(false);
        }
    }, [contentControl]);

    const handleCamViewer2DButton = button => {
        setCamViewer2DButton(button);
    };
    const handleChapterFrameOpen = () => {
        setIsVideoChapterOpen(!isVideoChapterOpen);
    };

    const handleDisconnect = (e, space_id, user_id) => {
        e.preventDefault();
        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log('unexpected space exit detected');
        }
        handleExitSpace(space_id);
    };

    const [sampleData, setSampleData] = React.useState(null);

    React.useEffect(() => {
        try {
            let a = '';
            for (let i = 0; i < 10000; i++) {
                a += 'a';
            }
            setSampleData(a);
            joinSpace(currentUser.data.id);
            setIsComponentRest(false);

            if (
                space &&
                space.users &&
                space.users.find(element => element.user_id === currentUser.data.id)
            ) {
                setIsControl(
                    space.users.find(element => element.user_id === currentUser.data.id)
                        .has_control,
                );
            }

            window.addEventListener('unhandledrejection', event => {
                console.log(event.reason);
            });

            return () => {
                setIsComponentRest(true);
                dispatch(resetSpace());
                dispatch(resetWebRTCOption());
                dispatch(resetSpaceChat());
            };
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
            history.push(`/space/lobby`);
        }
    }, []);

    React.useEffect(() => {
        restAPIPingResult = [];

        if (process.env.REACT_APP_START_TYPE === 'development') {
            console.log('add unexpected space exit event handling');
        }

        window.addEventListener('beforeunload', e =>
            handleDisconnect(e, space.id, currentUser.data.id),
        );
        window.addEventListener('unload', e => handleDisconnect(e, space.id, currentUser.data.id));
        return () => {
            window.removeEventListener('beforeunload', e =>
                handleDisconnect(e, space.id, currentUser.data.id),
            );
            window.removeEventListener('unload', e =>
                handleDisconnect(e, space.id, currentUser.data.id),
            );
        };
    }, [space && space.id]);

    React.useEffect(() => {
        try {
            if (space && space.id && space.isSpaceSocket === false) {
                if (process.env.REACT_APP_START_TYPE === 'development') {
                    console.log('detect zinnoHUB socket disconnect, trying to reconnect...');
                }
                subscribeHubSocket(
                    dispatch,
                    handleOpenCloseSpaceMessage,
                    sampleData,
                    handleNotificationOpen,
                    handleJoinCheck,
                    handleClearSpace,
                    currentUser.data.id,
                );
                joinHubSocket(space.id);
            }
        } catch (e) {}
    }, [space && space.isSpaceSocket]);

    React.useEffect(() => {
        if (!space) return;
        if (!space.contents) return;
        let contents = space.contents;
        setIsContents(false);

        for (let i = 0; i < contents.length; i++) {
            if (contents[i].activate === true) {
                setIsContents(contents[i].activate);
                setContent(contents[i]);
                setIsFollow(contents[i].is_follow);
                return;
            }
        }
        setIsContents(false);
        setContent(null);
    }, [space && space.contents]);

    React.useEffect(() => {
        let has_control = false;
        if (
            space &&
            space.users &&
            space.users.find(element => element.user_id === currentUser.data.id) &&
            space.users.find(element => element.user_id === currentUser.data.id).has_control
        ) {
            has_control = space.users.find(
                element => element.user_id === currentUser.data.id,
            ).has_control;
        }

        setIsControl(has_control);
    }, [space && space.users]);

    const handleOpenCloseSpaceMessage = () => {
        setIsEndSpace(true);
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleNotificationOpen = (message, type) => {
        setNotification({
            open: true,
            message: message,
            type: type,
        });
    };

    const joinSpace = async user_id => {
        try {
            const spaceId = props.space_id;
            subscribeHubSocket(
                dispatch,
                handleOpenCloseSpaceMessage,
                sampleData,
                handleNotificationOpen,
                handleJoinCheck,
                handleClearSpace,
                currentUser.data.id,
                setSpaceAccessErrorModal,
            );
            joinHubSocket(spaceId);
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
            setIsComponentRest(true);
            history.push(`/space/lobby`);
        }
    };

    const handleJoinCheck = isSuccess => {
        if (!isSuccess) {
            setIsComponentRest(true);
            history.push(`/space/lobby`);
        }
    };

    const handleOpenShareVideoSteam = isOpen => {
        setIsShareVideoStream(isOpen);
    };

    const handleTakeControlClick = async () => {
        takeControl(space.id);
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

    const renderAvatar = (space, webRtcStatusList) => {
        if (!space.users) return;

        try {
            const result = [];
            let cUser = space.users.find(element => element.user_id === currentUser.data.id);
            let ncUser = space.users.filter(element => element.user_id !== currentUser.data.id);

            if (cUser && cUser.user_id) {
                result.push(
                    <div key={cUser.user_id} className="Avatar">
                        <UserAvatar user={cUser} />
                    </div>,
                );
            }

            for (let i = 0; i < ncUser.length; i++) {
                if (!ncUser[i].hasOwnProperty('first_name')) return;

                //set color for webrtc status
                /*
                GREEN : success with STUN
                BLUE : success with TURN
                RED : failed peer connection
                ORANGE : failed data channel
                NONE : not possible to establish webRTC, probably user authorization issue
                */

                //get user info
                let webRtcStatus = webRtcStatusList.find(
                    element =>
                        element.user_id === ncUser[i].user_id &&
                        element.user_id !== currentUser.data.id,
                );

                let color = null;

                if (webRtcStatus) {
                    if (webRtcStatus.isPeerConnection && webRtcStatus.isDataChannel) {
                        if (webRtcStatus.isUsingTurn) {
                            color = '#3498DB';
                        } else {
                            color = '#14B474;';
                        }
                    } else if (!webRtcStatus.isPeerConnection) {
                        color = '#FF3B3B';
                    } else if (webRtcStatus.isPeerConnection && !webRtcStatus.isDataChannel) {
                        color = '#FFBB00';
                    }
                }

                let tempAvatar = <UserAvatar user={ncUser[i]} color={color} />;

                tempAvatar = (
                    <div key={ncUser[i].user_id} className="Avatar">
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
        if (isMemo) {
            setIsMemo(false);
        }
    };
    const handleMemoClick = () => {
        setIsMemo(!isMemo);
        if (isContentList) {
            setIsContentList(false);
        }
        if (isChat) {
            setIsChat(false);
        }
    };

    const handleMicClick = () => {
        let result = webRTCOption.isMic;
        if (webRTCOption.isMic) {
            result = false;
        } else {
            result = true;
        }
        dispatch(
            setWebRTCOption({
                ...webRTCOption,
                isMic: result,
            }),
        );
    };

    const handleSoundClick = () => {
        let result = webRTCOption.isSound;
        if (webRTCOption.isSound) {
            result = false;
        } else {
            result = true;
        }
        dispatch(
            setWebRTCOption({
                ...webRTCOption,
                isSound: result,
            }),
        );
    };

    const handleMemberClick = () => {
        if (isMember) {
            setIsMember(false);
        } else {
            setIsMember(true);
        }
    };

    const handleContentCloseClick = async content_id => {
        closeContent(space.id, content_id);
    };

    const handleExitSpace = space_id => {
        setIsComponentRest(true);
        exitSpace(space_id);
    };

    const handleClearSpace = () => {
        try {
            dispatch(resetSpaceUsers());
            unsubscribeHubSocket();
            leaveWebRtcSokcet(space.id, currentUser.data.id);
            unsubscribeWebRtcSocket(currentUser.data.id);
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        } finally {
            setIsComponentRest(true);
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
        setIsComponentRest(true);
        closeSpace(space.id);
    };

    const renderContents = () => {
        if (!space) return;
        if (!space.contents) return;
        let result = [];

        for (let i = 0; i < space.contents.length; i++) {
            if (space.contents[i].type === types.IMAGE_TOOL) {
                result.push(
                    <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
                        <ImageViewer
                            isFollow={isFollow}
                            content={space.contents[i]}
                            isControl={isControl}
                            width={ref && ref.current && ref.current.clientWidth}
                            height={ref && ref.current && ref.current.clientHeight}
                        />
                    </div>,
                );
            }
            if (space.contents[i].type === types.PDF_TOOL) {
                result.push(
                    <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
                        <PDFViewer
                            content={space.contents[i]}
                            isControl={isControl}
                            isFollow={isFollow}
                            width={ref && ref.current && ref.current.clientWidth}
                            height={ref && ref.current && ref.current.clientHeight}
                        />
                    </div>,
                );
            }

            if (space.contents[i].type === types.VIDEO_TOOL) {
                result.push(
                    <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
                        <VideoViewer
                            content={space.contents[i]}
                            isControl={isControl}
                            isChapterOpen={isVideoChapterOpen}
                            onClickChapterButton={handleChapterFrameOpen}
                        />
                    </div>,
                );
            }

            if (space.contents[i].type === types.BUNDLE_TOOL) {
                result.push(
                    <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
                        <BundleViewer
                            content={space.contents[i]}
                            isControl={isControl}
                            onNotificationOpen={handleNotificationOpen}
                            spaceID={space.id}
                        />
                    </div>,
                );
            }

            if (
                space.contents[i].module_name !== 'zinnoGLASS' &&
                space.contents[i].type === types.AR_CAM_TOOL
            ) {
                result.push(
                    <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
                        <CamImageViewer
                            content={space.contents[i]}
                            isControl={isControl}
                            width={ref && ref.current && ref.current.clientWidth}
                            height={ref && ref.current && ref.current.clientHeight}
                            isFollow={isFollow}
                        />
                    </div>,
                );
            } else if (
                // 'camera' === types.AR_CAM_TOOL ||
                // space.contents[i].type === types.MODEL_TOOL
                space.contents[i].type === types.AR_CAM_TOOL ||
                space.contents[i].type === types.MODEL_TOOL
            ) {
                result.push(
                    <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
                        <RemoveCamViewer
                            content={space.contents[i]}
                            isControl={true}
                            // isControl={isControl}
                            width={ref && ref.current && ref.current.clientWidth}
                            height={ref && ref.current && ref.current.clientHeight}
                            camViewer2DButton={handleCamViewer2DButton}
                        />
                    </div>,
                );
            }
        }

        return result;
    };

    const renderSideToolbar = () => {
        return (
            <div className={isContentList ? 'SideToolbarContainerOn' : 'SideToolbarContainerOff'}>
                <div className="SubScreenBox">
                    {space &&
                        space.contents &&
                        space.contents.map(element => (
                            <ContentListItem
                                key={element.id}
                                content={element}
                                currentUser={currentUser.data.id}
                                onClick={handleContentCloseClick}
                                handleNotificationOpen={handleNotificationOpen}
                            />
                        ))}
                </div>
                <button className="Note" onClick={() => setIsMemo(true)}>
                    <EditIcon color="#3E7BFA" size={18} />
                    Note
                </button>
            </div>
        );
    };
    const renderModal = () => {
        if (!space) return;
        return (
            <>
                <MembersModal
                    isOpen={isMember}
                    address={space.address}
                    users={space.users}
                    companyID={currentUser.data.company_id}
                    onClose={handleMemberClick}
                    onOpenNotification={handleNotificationOpen}
                    space_id={space.id}
                />
                <ContentsSearchModal
                    isOpen={isOpenContentSearch}
                    onClose={handleContentOpen}
                    onNotificationOpen={handleNotificationOpen}
                    spaceID={space.id}
                />
                <AttendeesModal
                    isOpen={isAttendeesModal}
                    space={space}
                    onClose={() => setIsAttendeesModal(!isAttendeesModal)}
                    sampleData={sampleData}
                />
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

    const isVideoPlaying = () => {
        if (contentControl.mode === 'timeline' && contentControl.data.state === 'play') {
            return true;
        }
        return false;
    };

    const handleContentListOpen = () => {
        setIsContentList(!isContentList);
        if (isMemo) {
            setIsMemo(false);
        }
    };

    return (
        <>
            {space && space !== {} && (
                <div className="SpaceContainer">
                    <div className="TopBarContainer">
                        <div className="SpaceInfoLayout">
                            <div className="SpaceTitle">
                                <button className="SiderButton" onClick={handleContentListOpen}>
                                    <SiderbarIcon />
                                </button>
                                <div className="Line"></div>
                                <div>
                                    <label className="Title3 SpaceTitle">{space.title}</label>
                                    <button
                                        className="Body2 AttendeesButton"
                                        onClick={() => setIsAttendeesModal(!isAttendeesModal)}
                                    >
                                        {`${space.users ? space.users.length : 0} Attendees`}
                                        <div>
                                            <ChevronRightIcon size={16} color="#596777" />
                                        </div>
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="AvatarList">
                            {space && renderAvatar(space, webRTCUsers)}
                            <div className="Avatar">
                                <AddUsersButton
                                    BGColor={ColorTypes.WHITE}
                                    borderColor={ColorTypes.WHITE_GRAY}
                                    iconColor={ColorTypes.ICON_GRAY}
                                    onClick={handleMemberClick}
                                    userNumber={space.users && space.users.length}
                                />
                            </div>
                        </div>
                        <div className="ButtonLayout">
                            <div className="SoundContainer">
                                <SoundButton
                                    BGColor={ColorTypes.ICON_BORDER_GRAY}
                                    iconColor={ColorTypes.ICON_GRAY}
                                    onClick={handleSoundClick}
                                />
                            </div>
                            <div className="MicContainer">
                                <MicButton
                                    BGColor={ColorTypes.ICON_BORDER_GRAY}
                                    iconColor={ColorTypes.ICON_GRAY}
                                    onClick={handleMicClick}
                                />
                            </div>
                            <div className="ExitContainer">
                                {process.env.REACT_APP_START_TYPE === 'development' && (
                                    <BaseFrameButton
                                        onClick={() => testPingSocket(sampleData)}
                                        icon={null}
                                        isOutlined={false}
                                        isLoading={false}
                                        width="3.688rem"
                                        height="1.875rem"
                                        baseColor={ColorTypes.PEN_COLOR_GREEN}
                                        title="Socket Ping"
                                        fontSize="10px"
                                    />
                                )}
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
                                <BaseFrameButton
                                    onClick={toggleExitModal}
                                    icon={null}
                                    isOutlined={false}
                                    isLoading={false}
                                    width="3.688rem"
                                    height="1.875rem"
                                    baseColor={ColorTypes.RED}
                                    title="End"
                                    fontSize="12px"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="ContentsContainer">
                        {isControl ? (
                            <div className="ContentTopOptionContainer" ref={optionContainerRef}>
                                <button
                                    className="FixedButtonPosition ContentsOpenButton"
                                    style={{ background: isContentOption ? '#E7E9EC' : '#FFFFFF' }}
                                    onClick={() => {
                                        setIsContentOption(!isContentOption);
                                    }}
                                >
                                    <CloudIcon />
                                    <label className="Body2">Contents</label>
                                    <div className={isContentOption ? 'DropDownOn' : 'DropDownOff'}>
                                        <ChevronDownIcon color={'#12273D'} />
                                    </div>
                                </button>
                                {isContentOption && (
                                    <div class="ContentOpenOption">
                                        <div
                                            className={
                                                isShareVideoStream
                                                    ? 'Body2 OptionDisabled'
                                                    : 'Body2 Option'
                                            }
                                            onClick={() => {
                                                requestPermissionSafari();
                                                setIsContentOption(!isContentOption);
                                                handleOpenShareVideoSteam(true);
                                            }}
                                        >
                                            {isMobile ? 'Cam' : 'Screen Share'}
                                        </div>
                                        <div
                                            className="Body2 Option"
                                            onClick={() => {
                                                setIsContentOption(!isContentOption);
                                                handleContentOpen();
                                            }}
                                        >
                                            Content
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="ContentTopOptionContainer">
                                <button
                                    className="FixedButtonPosition GetConrolButton"
                                    onClick={handleTakeControlClick}
                                >
                                    Get Control
                                </button>
                            </div>
                        )}

                        {renderSideToolbar()}

                        <div ref={ref} className="ContentsScreen">
                            {!isContents && (
                                <img
                                    alt="temp-screen"
                                    id="EmptyScreen"
                                    src="/icon/EmptySpace.png"
                                />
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
                                {renderContents()}
                                {space && space.id && (
                                    <WebRTC
                                        onNotificationOpen={handleNotificationOpen}
                                        isContents={
                                            content &&
                                            content.activate &&
                                            (content.type === types.MODEL_TOOL ||
                                                content.type === types.AR_CAM_TOOL ||
                                                content.type === types.SCREEN_SHARE_TOOL)
                                        }
                                        webRTCOption={webRTCOption}
                                        spaceID={space.id}
                                        currentUser={currentUser.data.id}
                                        content={content}
                                        onOpenShareVideoSteam={handleOpenShareVideoSteam}
                                        isShareVideoStream={isShareVideoStream}
                                        isControl={isControl}
                                        isComponentReset={isComponentReset}
                                    />
                                )}
                            </div>
                        </div>

                        <div
                            className="RightSidebarContainer"
                            style={{ height: isMemo || isChat ? '100%' : null }}
                        >
                            <div className="ControlButtonsContainer">
                                <SideToolButton
                                    onClick={handleChatClick}
                                    isActive={isChat}
                                    activeColor={'#2D3E60'}
                                    icon={<ChatIcon color={isChat ? '#ffffff' : null} />}
                                    isNotification={spaceChat.isNew}
                                />
                                <SideToolButton
                                    onClick={handleMemoClick}
                                    disabled={isVideoPlaying()}
                                    isActive={isMemo}
                                    activeColor={'#2D3E60'}
                                    icon={
                                        <NoteIcon
                                            color={isMemo ? '#ffffff' : null}
                                            opacity={isVideoPlaying() ? '0.5' : null}
                                        />
                                    }
                                />
                                {content &&
                                    content.activate &&
                                    !isControl &&
                                    (content.type === types.IMAGE_TOOL ||
                                        content.type === types.PDF_TOOL) && (
                                        <SideToolButton
                                            onClick={() => {
                                                dispatch(
                                                    updateSpaceContent({
                                                        ...content,
                                                        is_follow: !isFollow,
                                                    }),
                                                );
                                                setIsFollow(!isFollow);
                                            }}
                                            isActive={isFollow}
                                            activeColor={'#FF6565'}
                                            icon={
                                                <FollowIcon color={isFollow ? '#ffffff' : null} />
                                            }
                                        />
                                    )}
                                {content?.data?.chapters && content?.data.chapters.length > 0 && (
                                    <SideToolButton
                                        onClick={e => {
                                            handleChapterFrameOpen();
                                            e.stopPropagation();
                                        }}
                                        isActive={isVideoChapterOpen}
                                        activeColor={'#3E7BFA'}
                                        icon={
                                            <Bookmark
                                                color={isVideoChapterOpen ? '#ffffff' : null}
                                            />
                                        }
                                    />
                                )}
                                {camViewer2DButton?.icon ? (
                                    <SideToolButton
                                        onClick={camViewer2DButton.onClick}
                                        isActive={camViewer2DButton.isActive}
                                        //  activeColor={camViewer2DButton.activeColor}
                                        icon={camViewer2DButton.icon}
                                        activeColor={'#2D3E60'}
                                    />
                                ) : null}
                            </div>
                            {isChat && <Chat spaceTitle={space.title} />}
                            {isMemo && !isVideoPlaying() && (
                                <div className="MemoContainer">
                                    <Memo
                                        content={content}
                                        onNotificationOpen={handleNotificationOpen}
                                        onClose={() => setIsMemo(!isMemo)}
                                    />
                                </div>
                            )}
                        </div>
                        {renderModal()}
                    </div>
                </div>
            )}
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
            <MessageBox
                title="End Space"
                description="The Master has ended this space. Please return to the lobby."
                isOpen={isEndSpace}
                onClick={() => {
                    handleExitSpace(space.id);
                }}
            />
            <MessageBox
                title={spaceAccessErrorModal.title}
                description={spaceAccessErrorModal.description}
                isOpen={spaceAccessErrorModal.isOpen}
                onClick={() => {
                    handleExitSpace(space.id);
                }}
            />
            {!isControl && (
                <MessageBox
                    title="Leave Space"
                    description="Would you like to leave the space?"
                    buttonText1="Leave"
                    isOpen={isExit}
                    buttonCount={2}
                    onClick={() => {
                        handleExitSpace(space.id);
                    }}
                    onCancel={toggleExitModal}
                />
            )}
            {isControl && (
                <MessageBox
                    title="End Space"
                    description="Would you like to end the space? If you don’t want, you can just leave the space."
                    buttonText1="End"
                    buttonText2="Leave"
                    isOpen={isExit}
                    buttonCount={3}
                    onClick1={handleEndSpace}
                    onClick2={() => {
                        handleExitSpace(space.id);
                    }}
                    onCancel={toggleExitModal}
                />
            )}
        </>
    );
};

export default Space;
