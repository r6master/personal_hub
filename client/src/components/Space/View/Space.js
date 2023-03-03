import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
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
    testPingSocket,
    takeControl,
    closeContent,
    exitSpace,
    closeSpace,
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
import SiderbarIcon from '../../Common/Icon/Siderbar';
import CloudIcon from '../../Common/Icon/Cloud';
import ChevronDownIcon from '../../Common/Icon/ChevronDown';
import PDFViewer from './Viewer/PDFViewer';
import RemoveCamViewer from './Viewer/RemoteCamViewer';
import VideoViewer from './Viewer/VideoViewer/VideoViewer';
import * as types from '../type';
import FollowIcon from '../../Common/Icon/Follow';
import UnFollowIcon from '../../Common/Icon/UnFollow';
import ChevronRightIcon from '../../Common/Icon/ChevronRight';
import AttendeesModal from './AttendeesModal';
import MessageBox from '../../Common/Modal/MessageBox';
import EditIcon from '../../Common/Icon/Edit';
import Memo from './Memo';
import { v4 as uuid_v4 } from 'uuid';
import { isMobile } from 'react-device-detect';
import { updateSpaceUser, resetSpace, resetSpaceActivatedContent } from '../../../actions';

const Space = props => {
    let restAPIPingResult = [];
    const dispatch = useDispatch();
    const history = useHistory();
    const space = useSelector(state => state.space);
    const [spaceChat, setSpaceChat] = React.useState({
        isNew: false,
        messages: [],
    });
    const currentUser = useSelector(state => state.current_user);
    const [isExit, setIsExit] = React.useState(false);
    const [isComponentReset, setIsComponentReset] = React.useState(false);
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
    const [isContentOption, setIsContentOption] = React.useState(false);
    const [isContentList, setIsContentList] = React.useState(false);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const ref = React.useRef(null);
    const optionContainerRef = React.useRef(null);
    const [sampleData, setSampleData] = React.useState(null);

    // initialize space
    React.useEffect(() => {
        try {
            //1. initalize socket
            initializeSpaceSocket(currentUser.data.id);

            //3. component reset trigger
            setIsComponentReset(false);

            return () => {
                setIsComponentReset(true);
            };
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
            history.push(`/space/lobby`);
        }

        return () => {
            dispatch(resetSpace());
            setSpaceChat({
                isNew: false,
                messages: [],
            });
            dispatch(resetSpaceActivatedContent());
        };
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
                initializeSpaceSocket(currentUser.data.id);
            }
        } catch (e) {}
    }, [space && space.isSpaceSocket]);

    const setChatData = data => {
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

    const initializeSpaceSocket = async user_id => {
        try {
            const spaceId = props.space_id;
            subscribeHubSocket(
                dispatch,
                handleOpenCloseSpaceMessage,
                handleNotificationOpen,
                handleJoinCheck,
                handleClearSpace,
                spaceId,
                user_id,
                setSpaceAccessErrorModal,
                setChatData,
            );
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
            setIsComponentReset(true);
            history.push(`/space/lobby`);
        }
    };

    const handleJoinCheck = isSuccess => {
        if (!isSuccess) {
            setIsComponentReset(true);
            history.push(`/space/lobby`);
        }
    };

    const handleOpenShareVideoSteam = isOpen => {
        setIsShareVideoStream(isOpen);
    };

    const handleTakeControlClick = async () => {
        takeControl(space.info.id);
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
        if (!space.users) return;

        try {
            const result = [];
            let color = null;

            if (
                space.users.attendees[currentUser.data.id].status.networkSpace === 'connected' ||
                space.users.attendees[currentUser.data.id].status.networkWebrtc === 'connected'
            ) {
                color = '#14B474;';
            } else {
                color = '#FF3B3B';
            }

            result.push(
                <div key={currentUser.data.id} className="Avatar">
                    <UserAvatar
                        user={{
                            first_name: space.users.attendees[currentUser.data.id].info.firstName,
                            last_name: space.users.attendees[currentUser.data.id].info.lastName,
                            profile_url: space.users.attendees[currentUser.data.id].info.profileUrl,
                        }}
                        color={color}
                    />
                </div>,
            );

            color = null;
            for (let key in space.users.attendees) {
                if (key !== currentUser.data.id) {
                    //set color for webrtc status
                    /*
                    GREEN : success with STUN
                    BLUE : success with TURN
                    RED : failed peer connection
                    ORANGE : failed data channel
                    NONE : not possible to establish webRTC, probably user authorization issue
                    */

                    //get user info

                    if (space.users.attendees[key].status.networkStream === 'connected') {
                        color = '#14B474;';
                    } else {
                        color = '#FF3B3B';
                    }

                    let tempAvatar = (
                        <UserAvatar
                            user={{
                                first_name: space.users.attendees[key].info.firstName,
                                last_name: space.users.attendees[key].info.lastName,
                                profile_url: space.users.attendees[key].info.profileUrl,
                            }}
                            color={color}
                        />
                    );

                    tempAvatar = (
                        <div key={key} className="Avatar">
                            {tempAvatar}
                        </div>
                    );

                    result.push(tempAvatar);
                }
            }
            return result;
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const handleChatClick = isChat => {
        setIsChat(isChat);
    };

    const handleMicClick = () => {
        let attendees = space.users.attendees;
        let user = {
            [currentUser.data.id]: {
                ...attendees[currentUser.data.id],
                status: {
                    ...attendees[currentUser.data.id].status,
                    mute: !attendees[currentUser.data.id].status.mute,
                },
            },
        };
        dispatch(updateSpaceUser(user));
    };

    const handleSoundClick = () => {
        let attendees = space.users.attendees;
        for (let key of Object.keys(attendees)) {
            if (key !== currentUser.data.id) {
                let user = {
                    [key]: {
                        ...attendees[key],
                        status: {
                            ...attendees[key].status,
                            mute: !attendees[key].status.mute,
                        },
                    },
                };
                dispatch(updateSpaceUser(user));
            }
        }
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

    const handleExitSpace = () => {
        setIsComponentReset(true);
        exitSpace(space.info.id);
    };

    const handleClearSpace = () => {
        try {
            unsubscribeHubSocket();
            leaveWebRtcSokcet(space.id, currentUser.data.id);
            unsubscribeWebRtcSocket(currentUser.data.id);
        } catch (e) {
            console.log('[ERROR] ' + e.message);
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
        setIsComponentReset(true);
        closeSpace(space.info.id);
    };

    const renderContents = () => {
        if (!space) return;
        if (!space.contents) return;
        let result = [];

        for (let i = 0; i < space.contents.length; i++) {
            // if (space.contents[i].type === types.IMAGE_TOOL) {
            //     result.push(
            //         <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
            //             <ImageViewer
            //                 isFollow={isFollow}
            //                 content={space.contents[i]}
            //                 isControl={isControl}
            //                 width={ref && ref.current && ref.current.clientWidth}
            //                 height={ref && ref.current && ref.current.clientHeight}
            //             />
            //         </div>,
            //     );
            // }
            if (space.contents[i].info.type === types.PDF_TOOL) {
                result.push(
                    <div className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}>
                        <PDFViewer
                            content={space.contents[i]}
                            isControl={space.users.controller === currentUser.data.id}
                            isFollow={isFollow}
                            width={ref && ref.current && ref.current.clientWidth}
                            height={ref && ref.current && ref.current.clientHeight}
                        />
                    </div>,
                );
            }

            // if (space.contents[i].type === types.VIDEO_TOOL) {
            //     result.push(
            //         <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
            //             <VideoViewer content={space.contents[i]} isControl={isControl} />
            //         </div>,
            //     );
            // }

            // if (space.contents[i].type === types.BUNDLE_TOOL) {
            //     result.push(
            //         <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
            //             <BundleViewer
            //                 content={space.contents[i]}
            //                 isControl={isControl}
            //                 onNotificationOpen={handleNotificationOpen}
            //                 spaceID={space.id}
            //             />
            //         </div>,
            //     );
            // }

            // if (
            //     space.contents[i].module_name !== 'zinnoGLASS' &&
            //     space.contents[i].type === types.AR_CAM_TOOL
            // ) {
            //     result.push(
            //         <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
            //             <CamImageViewer
            //                 content={space.contents[i]}
            //                 isControl={isControl}
            //                 width={ref && ref.current && ref.current.clientWidth}
            //                 height={ref && ref.current && ref.current.clientHeight}
            //                 isFollow={isFollow}
            //             />
            //         </div>,
            //     );
            // } else if (
            //     space.contents[i].type === types.AR_CAM_TOOL ||
            //     space.contents[i].type === types.MODEL_TOOL
            // ) {
            //     result.push(
            //         <div className={space.contents[i].activate ? 'ContentOn' : 'ContentOff'}>
            //             <RemoveCamViewer
            //                 content={space.contents[i]}
            //                 isControl={isControl}
            //                 width={ref && ref.current && ref.current.clientWidth}
            //                 height={ref && ref.current && ref.current.clientHeight}
            //             />
            //         </div>,
            //     );
            // }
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

    return (
        <>
            {space && space !== {} && (
                <div className="SpaceContainer">
                    <div className="TopBarContainer">
                        <div className="SpaceInfoLayout">
                            <div className="SpaceTitle">
                                <button
                                    className="SiderButton"
                                    onClick={() => setIsContentList(!isContentList)}
                                >
                                    <SiderbarIcon />
                                </button>
                                <div className="Line"></div>
                                <div>
                                    <label className="Title3 SpaceTitle">{space.info.title}</label>
                                    <button
                                        className="Body2 AttendeesButton"
                                        onClick={() => setIsAttendeesModal(!isAttendeesModal)}
                                    >
                                        {`${
                                            space.users
                                                ? Object.keys(space.users.attendees).length
                                                : 0
                                        } Attendees`}
                                        <div>
                                            <ChevronRightIcon size={16} color="#596777" />
                                        </div>
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="AvatarList">
                            {renderAvatar(space)}
                            <div className="Avatar">
                                <AddUsersButton
                                    BGColor={ColorTypes.WHITE}
                                    borderColor={ColorTypes.WHITE_GRAY}
                                    iconColor={ColorTypes.ICON_GRAY}
                                    onClick={handleMemberClick}
                                    userNumber={
                                        space.users ? Object.keys(space.users.attendees).length : 0
                                    }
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
                        {space.users.controller === currentUser.data.id ? (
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
                            {content &&
                                content.activate &&
                                !space.users.controller === currentUser.data.id &&
                                (content.type === types.IMAGE_TOOL ||
                                    content.type === types.PDF_TOOL) && (
                                    <button
                                        className="FollowButton"
                                        onClick={() => {
                                            setIsFollow(!isFollow);
                                        }}
                                    >
                                        {isFollow ? <UnFollowIcon /> : <FollowIcon />}
                                    </button>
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
                                {space && space.info.id && (
                                    <WebRTC
                                        onNotificationOpen={handleNotificationOpen}
                                        currentUserID={currentUser.data.id}
                                        onOpenShareVideoSteam={handleOpenShareVideoSteam}
                                        isShareVideoStream={isShareVideoStream}
                                        isComponentReset={isComponentReset}
                                    />
                                )}
                            </div>
                        </div>
                        {!isMemo && (
                            <div className="ChatContainer">
                                <div className={isChat ? 'activeChatButton' : 'ChatButton'}>
                                    <ChatButton
                                        isNew={spaceChat.isNew}
                                        onConfirmMessage={() => {
                                            setSpaceChat({ ...spaceChat, isNew: false });
                                        }}
                                        onClick={handleChatClick}
                                    />
                                </div>
                                {isChat && (
                                    <Chat spaceTitle={space.info.title} spaceChat={spaceChat} />
                                )}
                            </div>
                        )}
                        {isMemo && (
                            <div className="MemoContainer">
                                <Memo
                                    content={content}
                                    onNotificationOpen={handleNotificationOpen}
                                    onClose={() => setIsMemo(!isMemo)}
                                />
                            </div>
                        )}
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
            {!space.users.controller === currentUser.data.id && (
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
