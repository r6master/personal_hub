import React, { useEffect, createRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { authorizeRequest } from '../../../../utils/token';
import {
    confirmSpaceChat,
    resetSpace,
    resetSpaceChat,
    setWebRTCOption,
    resetWebRTCOption,
    updateSpaceContent,
} from '../../../../actions';
import { Avatar } from '@mui/material';
import { useHistory } from 'react-router-dom';
import '../../Style/Spaces.css';
import ContentDownloadIcon from '../../../Common/Icon/ContentDownload';
import CameraIcon from '../../../Common/Icon/Camera';
import ContentsSearchModal from './Contents/ContentsSearchModal';
import * as ColorTypes from '../../../Common/Style/ColorType';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import CopyButton from '../../../Common/Button/Copy';
import BaseFrameButton from '../../../Common/Button/BaseFrame';
import SoundButton from '../../../Common/Button/Sound';
import MicButton from '../../../Common/Button/Mic';
import AddUsersButton from '../../../Common/Button/AddUsers';
import ChatButton from '../../../Common/Button/Chat';
import MasterBadge from '../../../Common/ETC/MasterBadge';
import { subscribeSocket, unsubscribeSocket, joinSocket } from '../socket';
import Chat from './Chat/Chat';
import MembersModal from './Memebers/MembersModal';
import Notification from '../../../Common/ETC/Notification';
import ContentSubScreen from './Contents/ContentSubScreen';
import WebRTC from './WebRTC/WebRTC';
import { useScreenshot } from 'use-react-screenshot';
import { unsubscribeConnection } from '../webrtcSocket';
import ExitModal from './ExitModal';
import ImageViewer from './Contents/Viewer/ImageViewer';
import EmptyCrown from '../../../Common/Icon/EmptyCrown';
import ListIcon from '../../../Common/Icon/ListIcon';
import LogoutIcon from '../../../Common/Icon/Logout';
import CrownIcon from '../../../Common/Icon/Crown';
import PDFViewer from './Contents/Viewer/PDFViewer';
import RemoveCamViewer from './Contents/Viewer/RemoteCamViewer';
import VideoViewer from './Contents/Viewer/VideoViewer';
import * as types from '../type';
// import ArrowRightIcon from '../../../Common/Icon/ArrowRight';
// import { useScreenshot } from 'use-react-screenshot';
// import DeterminateProgress from '../../../Common/ETC/DeterminateProgress';
// import InfoNotification from '../../../Common/ETC/InfoNotification';

const Space = props => {
    const dispatch = useDispatch();
    const history = useHistory();
    const space = useSelector(state => state.spaces.space);
    const spaceChat = useSelector(state => state.spaces.space_chat);
    const currentUser = useSelector(state => state.current_user);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const [isExit, setIsExit] = React.useState(false);
    const [isChat, setIsChat] = React.useState(false);
    const [isMember, setIsMember] = React.useState(false);
    const [isContents, setIsContents] = React.useState(false);
    const [content, setContent] = React.useState(null);
    const [isContentsOption, setIsContentsOption] = React.useState(false);
    const [isOpenMyCam, setIsOpenMyCam] = React.useState(false);
    const [isOpenContentSearch, setIsOpenContentSearch] = React.useState(false);
    const [isControl, setIsControl] = React.useState(false);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const ref = React.useRef(null);
    // const [image, takeScreenshot] = useScreenshot();

    const getImage = async (content, screenRef) => {
        try {
            var canvas = document.createElement('canvas');
            canvas.width = 1280;
            canvas.height = 720;
            var context = canvas.getContext('2d');

            context.drawImage(screenRef.current, 0, 0, 1280, 720);
            var data_uri = canvas.toDataURL('image/jpeg', 1.0);

            dispatch(updateSpaceContent({ ...content, screenShot: data_uri }));
        } catch (e) {
            console.log(e);
        }
    };

    useEffect(() => {
        try {
            joinSpace(currentUser.data.id);

            if (
                space.users &&
                space.users.find(element => element.user_id === currentUser.data.id)
            ) {
                setIsControl(
                    space.users.find(element => element.user_id === currentUser.data.id)
                        .has_control,
                );
            }

            return () => {
                unsubscribeSocket();
                unsubscribeConnection(currentUser.data.id);
                dispatch(resetSpace());
                dispatch(resetWebRTCOption());
                dispatch(resetSpaceChat());
            };
        } catch (e) {
            console.log(e.message);
            history.push(`/space/lobby`);
        }
    }, []);

    useEffect(() => {
        if (!space) return;
        if (!space.contents) return;
        let contents = space.contents;
        setIsContents(false);

        setIsOpenMyCam(false);
        const myContent = contents.find(
            element => element.type === 'camera' && element.user_id === currentUser.data.id,
        );

        if (myContent) {
            setIsOpenMyCam(true);
        }

        for (let i = 0; i < contents.length; i++) {
            if (contents[i].activate === true) {
                setIsContents(contents[i].activate);
                setContent(contents[i]);
                return;
            }
        }
        setIsContents(false);
        setContent(null);
    }, [space && space.contents]);

    useEffect(() => {
        if (space.users && space.users.find(element => element.user_id === currentUser.data.id)) {
            setIsControl(
                space.users.find(element => element.user_id === currentUser.data.id).has_control,
            );
        }
    }, [space && space.users]);

    const closeSpace = () => {
        history.push(`/space/lobby`);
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
            const request = await axios.put(
                '/api/space_join',
                { space_id: spaceId, address: space.address },
                authorizeRequest(),
            );
            const { is_success, space_id } = request.data;

            if (is_success) {
                subscribeSocket(dispatch, closeSpace);
                joinSocket(space_id, user_id);
            } else {
                history.push(`/space/lobby`);
            }
        } catch (e) {
            console.log(e.message);
            history.push(`/space/lobby`);
        }
    };

    const handleTakeControlClick = async () => {
        const request = await axios.put(
            '/api/space_take_control',
            { space_id: space.id },
            authorizeRequest(),
        );
        const { is_success, message } = request.data;

        if (!is_success) {
            handleNotificationOpen(message, 'error');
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

    const renderAvatar = () => {
        if (!space.users) return;

        try {
            const result = [];
            for (let i = 0; i < space.users.length; i++) {
                let tempAvatar = null;
                if (space.users[i].profile_url === null) {
                    tempAvatar = (
                        <Avatar
                            alt={space.users[i].first_name[0] + space.users[i].last_name[0]}
                            sx={{
                                width: '32px',
                                height: '32px',
                                fontSize: '12px',
                                bgcolor: space.users[i].profile_color,
                            }}
                        >
                            {space.users[i].first_name[0].toUpperCase()}
                            {space.users[i].last_name[0].toUpperCase()}
                        </Avatar>
                    );
                } else {
                    tempAvatar = (
                        <Avatar
                            alt={space.users[i].first_name[0] + space.users[i].last_name[0]}
                            src={space.users[i].profile_url}
                            sx={{
                                width: '32px',
                                height: '32px',
                            }}
                        />
                    );
                }

                if (space.users[i].has_control) {
                    tempAvatar = (
                        <MasterBadge
                            positionVertical="bottom"
                            positionHorizontal="right"
                            component={tempAvatar}
                        />
                    );
                }

                tempAvatar = (
                    <div key={space.users[i].user_id} className="Avatar">
                        {tempAvatar}
                    </div>
                );

                result.push(tempAvatar);
            }
            return result;
        } catch (e) {}
    };

    const handleChatClick = isChat => {
        setIsChat(isChat);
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

    const handleArCAMClick = async () => {
        console.log({ space: space.id });
        const request = await axios.post(
            '/api/space_ar_camera_open',
            { space_id: space.id },
            authorizeRequest(),
        );
        const { is_success, message } = request.data;

        if (!is_success) {
            handleNotificationOpen(message, 'error');
        }

        dispatch(
            setWebRTCOption({
                ...webRTCOption,
                isArCAM: true,
            }),
        );
    };

    const handleArCAMCloseClick = async content_id => {
        const request = await axios.put(
            '/api/space_content_remove',
            { space_id: space.id, id: content_id },
            authorizeRequest(),
        );
        const { is_success, message } = request.data;

        if (!is_success) {
            handleNotificationOpen(message, 'error');
        }

        dispatch(
            setWebRTCOption({
                ...webRTCOption,
                isArCAM: false,
            }),
        );
    };

    const handleContentsOptionClick = () => {
        if (isContentsOption) {
            setIsContentsOption(false);
        } else {
            setIsContentsOption(true);
        }
    };

    const handleExitSpace = async () => {
        await axios.put(
            `/api/space_exit?space_id=${space.id}`,
            { space_id: space.id },
            authorizeRequest(),
        );
        dispatch(resetSpaceChat());
        unsubscribeConnection(currentUser.data.id);
        history.push(`/space/lobby`);
    };

    const toggleExitModal = () => {
        setIsExit(!isExit);
    };

    const EndSpace = async () => {
        const request = await axios.put(
            `/api/space_quit?space_id=${space.id}`,
            { space_id: space.id },
            authorizeRequest(),
        );
        const { is_success } = request.data;
        if (is_success) {
            history.push(`/space/lobby`);
        }
    };

    const renderContentViewer = () => {
        let result = [];
        for (let i = 0; i < space.contents.length; i++) {
            switch (space.contents[i].type) {
                case types.AR_CAM_TOOL || types.MODEL_TOOL:
                    result.push(
                        <div
                            className="Content"
                            style={{
                                display: space.contents[i].activate ? 'block' : 'none',
                            }}
                        >
                            <RemoveCamViewer content={space.contents[i]} isControl={isControl} />
                        </div>,
                    );
                    break;

                case types.IMAGE_TOOL:
                    result.push(
                        <div
                            className="Content"
                            style={{
                                display: space.contents[i].activate ? 'block' : 'none',
                            }}
                        >
                            <ImageViewer
                                content={space.contents[i]}
                                isControl={isControl}
                                width={ref && ref.current && ref.current.clientWidth}
                                height={ref && ref.current && ref.current.clientHeight}
                            />
                        </div>,
                    );
                    break;

                case types.PDF_TOOL:
                    result.push(
                        <div
                            className="Content"
                            style={{
                                display: space.contents[i].activate ? 'block' : 'none',
                            }}
                        >
                            <PDFViewer
                                content={space.contents[i]}
                                isControl={isControl}
                                width={ref && ref.current && ref.current.clientWidth}
                                height={ref && ref.current && ref.current.clientHeight}
                            />
                        </div>,
                    );

                    break;

                case types.VIDEO_TOOL:
                    result.push(
                        <div
                            className="Content"
                            style={{
                                display: space.contents[i].activate ? 'block' : 'none',
                            }}
                        >
                            <VideoViewer content={space.contents[i]} isControl={isControl} />
                        </div>,
                    );
                    break;
            }
        }
        return result;
    };

    return (
        <>
            <div className="SpaceContainer">
                {space !== {} && space !== null && (
                    <div className="TopBarContainer">
                        <button id="ContentsButton" onClick={handleContentsOptionClick}>
                            {isContentsOption ? (
                                <LogoutIcon color={ColorTypes.CLOSE_GRAY} size={18} />
                            ) : (
                                // <CloudIcon color={ColorTypes.MAINBLUE} size={18} />
                                <ListIcon color={ColorTypes.MAINBLUE} size={18} />
                            )}
                            <label className="LargeLabel">
                                {isContentsOption ? 'Close' : 'Contents'}
                            </label>
                        </button>
                        <div className="SpaceInfoLayout">
                            <div className="SpaceTitle">
                                <label className="H6">
                                    {space.title}
                                    <span class="tooltip-text">{space.title}</span>
                                </label>
                                <CopyToClipboard
                                    // text={`${window.location.href.split('=')[0]}=${
                                    //     spaces.space.address
                                    // }`}
                                    text={space.address}
                                >
                                    <CopyButton
                                        onClick={() => {
                                            return;
                                        }}
                                    />
                                </CopyToClipboard>
                            </div>
                            <label className="MediumLabel">
                                {space.users && space.users.length} Participants
                            </label>
                        </div>
                        <div className="AvatarList">
                            {renderAvatar()}
                            <div className="Avatar">
                                <AddUsersButton
                                    BGColor={ColorTypes.WHITE}
                                    borderColor={ColorTypes.WHITE_GRAY}
                                    iconColor={ColorTypes.ICON_GRAY}
                                    onClick={handleMemberClick}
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
                )}
                <div className="ContentsContainer">
                    {isContentsOption && (
                        <div className="ContentsSelect">
                            {isControl ? (
                                <div className="ContentsMasterButtonContainer">
                                    <div className="TitleFrame">
                                        <label>You are the</label>
                                        <label>&nbsp;</label>
                                        <label className="TitleUnderLine">Master</label>
                                        <label>&nbsp;now</label>
                                        <CrownIcon className={'CrownIcon'} />
                                    </div>
                                    <div className="ButtonFrame">
                                        <button
                                            className="ImportContentButton MediumLabel"
                                            onClick={handleContentOpen}
                                        >
                                            <ContentDownloadIcon
                                                color={ColorTypes.WHITE}
                                                size={18}
                                            />
                                            &nbsp; Contents
                                        </button>
                                        <button
                                            className="ShareCameraButton MediumLabel"
                                            onClick={handleArCAMClick}
                                            disabled={true}
                                        >
                                            <CameraIcon color={ColorTypes.WHITE} size={18} />
                                            &nbsp; AR Cam
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    className="GetMasterButtonContainer H8"
                                    onClick={handleTakeControlClick}
                                >
                                    <label>Get the Master Control</label>
                                    <div className="CrownFrame">
                                        <EmptyCrown size={18} color={ColorTypes.ICON_YELLOW} />
                                    </div>
                                </button>
                            )}
                            <div className="SubScreenBox">
                                {space.contents &&
                                    space.contents.map(element => (
                                        <ContentSubScreen
                                            key={element.id}
                                            content={element}
                                            currentUser={currentUser.data.id}
                                            onClick={handleArCAMCloseClick}
                                            handleNotificationOpen={handleNotificationOpen}
                                        />
                                    ))}
                            </div>
                        </div>
                    )}
                    <div ref={ref} className="ContentsScreen">
                        {space.contents && renderContentViewer()}
                        {!isContents && (
                            <img alt="temp-screen" id="tempScreen" src="/icon/EmptySpace.png" />
                        )}
                        {space.users && (
                            <WebRTC
                                handleNotificationOpen={handleNotificationOpen}
                                isContents={
                                    content &&
                                    content.activate &&
                                    (content.type === types.MODEL_TOOL ||
                                        content.type === types.AR_CAM_TOOL)
                                }
                                webRTCOption={webRTCOption}
                                spaceID={space.id}
                                currentUser={currentUser.data.id}
                                getImage={getImage}
                            />
                        )}
                    </div>
                    <div className="ChatContainer">
                        <div className={isChat ? 'activeChatButton' : 'ChatButton'}>
                            <ChatButton
                                isNew={spaceChat.isNew}
                                onConfirmMessage={() => dispatch(confirmSpaceChat())}
                                onClick={handleChatClick}
                            />
                        </div>
                        {isChat && (
                            <Chat participantsCount={space.users ? space.users.length : 0} />
                        )}
                    </div>
                </div>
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
                <ExitModal
                    isOpen={isExit}
                    onClose={toggleExitModal}
                    onExit={handleExitSpace}
                    onEndSpace={EndSpace}
                    master={isControl}
                />
            </div>
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </>
    );
};

export default Space;
