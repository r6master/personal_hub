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
    activateContent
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
    const [isChat, setIsChat] = React.useState(false);
    const [isMember, setIsMember] = React.useState(false);
    const [isEndSpace, setIsEndSpace] = React.useState(false);
    const [spaceAccessErrorModal, setSpaceAccessErrorModal] = React.useState({
        isOpen: false,
        title: '',
        description: '',
    });
    const [isMemo, setIsMemo] = React.useState(false);
    const [isShareVideoStream, setIsShareVideoStream] = React.useState(false);
    const [isAttendeesModal, setIsAttendeesModal] = React.useState(false);
    const [isOpenContentSearch, setIsOpenContentSearch] = React.useState(false);
    const [isContentOption, setIsContentOption] = React.useState(false);
    const [isContentList, setIsContentList] = React.useState(false);
    const [isVideoChapterOpen, setIsVideoChapterOpen] = React.useState(false);
    const [camViewer2DButton, setCamViewer2DButton] = React.useState({});
    const [isFollow, setIsFollow] = React.useState(true);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const ref = React.useRef(null);
    const optionContainerRef = React.useRef(null);
    const activatedContent = space?.activatedContent;
    // video play하면 노트 꺼짐
    // React.useEffect(() => {
    //     if (contentControl.mode === 'timeline' && contentControl.data.state === 'play') {
    //         setIsMemo(false);
    //     }
    // }, [contentControl]);

    const handleCamViewer2DButton = button => {
        setCamViewer2DButton(button);
    };
    const handleChapterFrameOpen = () => {
        setIsVideoChapterOpen(!isVideoChapterOpen);
    };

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
            dispatch(resetSpaceActivatedContent());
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
        const content = space.contents.find(element=>element.isActivated === true)
        takeControl(space.info.id);
        activateContent(space.info.id, content.id)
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

    const handleChatClick = () => {
        setIsChat(!isChat);
        if (isChat) {
            setSpaceChat(prevSpaceChat => {
                return { ...prevSpaceChat, isNew: false };
            });
        }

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
        dispatch(resetSpaceActivatedContent());
    };

    const handleClearSpace = () => {
        try {
            unsubscribeHubSocket();
            leaveWebRtcSokcet(space.id, currentUser.data.id);
            unsubscribeWebRtcSocket(currentUser.data.id);
            dispatch(resetSpaceActivatedContent());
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
            if (!space.contents[i]) return;

            if (space.contents[i].info.type === types.IMAGE_TOOL) {
                result.push(
                    <div className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}>
                        <ImageViewer
                            content={space.contents[i]}
                            isControl={space.users.controller === currentUser.data.id}
                            isFollow={isFollow}
                        />
                    </div>,
                );
            }

            if (space.contents[i].info.type === types.PDF_TOOL) {
                result.push(
                    <div className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}>
                        <PDFViewer
                            content={space.contents[i]}
                            isControl={space.users.controller === currentUser.data.id}
                            isFollow={isFollow}
                        />
                    </div>,
                );
            }

            if (space.contents[i].info.type === types.VIDEO_TOOL) {
                result.push(
                    <div className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}>
                        <VideoViewer
                            content={space.contents[i]}
                            isControl={space.users.controller === currentUser.data.id}
                            isChapterOpen={isVideoChapterOpen}
                            onClickChapterButton={handleChapterFrameOpen}
                        />
                    </div>,
                );
            }

            if (space.contents[i].info.type === types.BUNDLE_TOOL) {
                result.push(
                    <div className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}>
                        <BundleViewer
                            content={space.contents[i]}
                            isControl={space.users.controller === currentUser.data.id}
                            spaceID={space.info.id}
                        />
                    </div>,
                );
            }

            if (
                space.contents[i].info.module_name !== 'zinnoGLASS' &&
                space.contents[i].info.type === types.AR_CAM_TOOL
            ) {
                result.push(
                    <div className={space.contents[i].isActivated ? 'ContentOn' : 'ContentOff'}>
                        <CamImageViewer
                            content={space.contents[i]}
                            isControl={space.users.controller === currentUser.data.id}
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
                                content={element}
                                onClick={handleContentCloseClick}
                                handleNotificationOpen={handleNotificationOpen}
                            />
                        ))}
                </div>
                {/* <button className="Note" onClick={() => setIsMemo(true)}>
                    <EditIcon color="#3E7BFA" size={18} />
                    Note
                </button> */}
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

    const isVideoPlaying = () => {
        const activatedContent = space.activatedContent;
        if (activatedContent?.info === 'video' && activatedContent.control?.isPlay === true) {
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
                            {space.activatedContent && !space.activatedContent.id && (
                                <img
                                    alt="temp-screen"
                                    id="EmptyScreen"
                                    src="/icon/EmptySpace.png"
                                />
                            )}
                            {/* {content &&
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
                                )} */}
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
                                {space.activatedContent &&
                                    space.activatedContent.isActivated &&
                                    space.users.controller !== currentUser.data.id &&
                                    (space.activatedContent.info.type === types.IMAGE_TOOL ||
                                        space.activatedContent.info.type === types.PDF_TOOL) && (
                                        <SideToolButton
                                            onClick={() => {
                                                setIsFollow(!isFollow);
                                            }}
                                            isActive={isFollow}
                                            activeColor={'#FF6565'}
                                            icon={
                                                <FollowIcon color={isFollow ? '#ffffff' : null} />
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
                            {/* {isMemo && !isVideoPlaying() && (
                                <div className="MemoContainer">
                                    <Memo
                                        content={activatedContent}
                                        onNotificationOpen={handleNotificationOpen}
                                        onClose={() => setIsMemo(!isMemo)}
                                    />
                                </div>
                            )} */}
                        </div>
                        {!isMemo && (
                            <div className="ChatContainer">
                                {/* <div className={isChat ? 'activeChatButton' : 'ChatButton'}>
                                    <ChatButton
                                        isNew={spaceChat.isNew}
                                        onConfirmMessage={() => {
                                            setSpaceChat({ ...spaceChat, isNew: false });
                                        }}
                                        onClick={handleChatClick}
                                    />
                                </div> */}
                                {isChat && (
                                    <Chat spaceTitle={space.info.title} spaceChat={spaceChat} />
                                )}
                            </div>
                        )}
                        {/* {isMemo && (
                            <div className="MemoContainer">
                                <Memo
                                    content={space.activatedContent}
                                    onNotificationOpen={handleNotificationOpen}
                                    onClose={() => setIsMemo(!isMemo)}
                                />
                            </div>
                        )} */}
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
