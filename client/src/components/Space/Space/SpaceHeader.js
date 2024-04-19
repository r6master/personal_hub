import React from 'react';
import styles from '../Style/Space.module.css';
import { StyledToolTip } from '../../Common/Style/CommonComponentStyle';
import { useDispatch, useSelector } from 'react-redux';
import MicrophoneDisabled from '../../Common/Icon/MicrophoneDisabled';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import Leave from '../../Common/Button/Leave';
import { setVideoSource, setSpaceSelectedDeviceID, updateSpaceLocalDevice } from '../../../actions';
import AttendeesModal from '../View/AttendeesModal';
import InputSettingModal from '../View/InputSettingModal';
import MessageBox from '../../Common/Modal/MessageBox';
import OptionDropDown from '../../Common/ETC/OptionDropDown';
import SpeakerDisabled from '../../Common/Icon/SpeakerDisabled';
import Speaker2 from '../../Common/Icon/Speaker2';
import SidebarRightIcon from '../../Common/Icon/SidebarRightArrow';
import SidebarLeftIcon from '../../Common/Icon/SidebarLeftArrow';
import Microphone from '../../Common/Icon/Microphone';
import OpenFile from '../../Common/Icon/OpenFile';
import SpaceDetail from '../SpaceCommon/SpaceDetail';
import ContentsSearchModal from '../View/Contents/ContentsSearchModal';
import ExportReport from '../View/ExportReport';
import { notifyOpenContent, notifyCloseContent } from '../socket';
import { findWindowContentIndex } from '../../../utils/getWindowInfo';
import { getDevicesList } from '../../../utils/getDevicesList';
import AttendeeAvatar from './AttendeeAvatar';
import useDisplay from '../../../utils/CustomHooks/useDisplay';
import SpaceHeaderMobile from '../ResponsiveComponents/SpaceHeaderMobile';
import ContentListMobile from '../ResponsiveComponents/ContentListMobile';
import SpaceControlMobile from '../ResponsiveComponents/SpaceControlMobile';
import ContentDetail from '../../Content/ContentCommon/ContentDetail';
import { createDummyContent } from '../../Content/ContentCommon/ContentHelper';

function SpaceHeader({
    onClickSpeakerButton,
    onClickMicButton,
    onExitSpace,
    onEndSpace,
    onContentListOpen,
    onTakeControl,
    onInfoUpdate,
    setNotificationStatus,
    isSplitView,
    isContentList,
    isEndSpace,
    setScreenShareTrack,
}) {
    const dispatch = useDispatch();
    const { display } = useDisplay();
    const spaceInfo = useSelector(state => state.space.info);
    const spaceController = useSelector(state => state.space.controller);
    const spaceHost = useSelector(state => state.space.host);
    const isPlaySound = useSelector(state => state.space.status.is_play_sound);
    const spaceAttendees = useSelector(state => state.space.attendees);
    const spaceAttendeesStatus = useSelector(state => state.space.attendees_status);
    const contents = useSelector(state => state.space.contents);
    const currentUser = useSelector(state => state.current_user.data);
    const privacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const isStreamingAvailable = useSelector(state => state.space.status.is_streaming_available);
    const videoSource = useSelector(state => state.space.local_device.video_source);
    const [isAttendeesModal, setIsAttendeesModal] = React.useState(false);
    const [isInputSettingsOpen, setIsInputSettingsOpen] = React.useState(false);
    const [isEndConfirmOpen, setIsEndConfirmOpen] = React.useState(false);
    const [isExportReportModal, setIsExportReportModal] = React.useState(false);
    const [isExit, setIsExit] = React.useState(false);
    const [isContentOptions, setIsContentOptions] = React.useState(false);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [isRefresh, setIsRefresh] = React.useState(false);
    const [isOpenContentSearch, setIsOpenContentSearch] = React.useState(false);
    const [spacePrivacyLevel, setSpacePrivacyLevel] = React.useState('');
    const [isContentUploadModal, setIsContentUploadModal] = React.useState(false);
    const [camList, setCamList] = React.useState([]);
    const [isControlMenu, setIsControlMenu] = React.useState(false);
    const [isOpenDetail, setIsOpenDetail] = React.useState(false);
    const [content, setContent] = React.useState(null);
    const [isDeviceGranted, setIsDeviceGranted] = React.useState({
        microphone: false,
        camera: false,
    });

    const screenShareOption = {
        audio: false,
        video: true,
    };

    React.useEffect(() => {
        // cam, mic의 permission status 변경을 감지
        handleDevicePermissionChange('camera');
        handleDevicePermissionChange('mic');
    }, []);

    React.useEffect(() => {
        navigator.mediaDevices
            .enumerateDevices()
            .then(devices => {
                const cameras = devices.filter(device => device.kind === 'videoinput');
                cameras.forEach(camera => {
                    setCamList([...camList, camera.label]);
                });
            })
            .catch(error => console.error('카메라 목록을 가져오는 중 에러 발생:', error));
    }, []);

    React.useEffect(() => {
        if (isRefresh) {
            //스페이스 정보 업데이트
            onInfoUpdate();
            setIsRefresh(false);
        }
    }, [isRefresh]);

    React.useEffect(() => {
        // mobile breakpoint를 벗어나면 모바일 메뉴 닫기
        if (display !== 'mobile') {
            setIsControlMenu(false);
        }
    }, [display]);

    React.useEffect(() => {
        if (spaceInfo.privacy_level && privacyLevel.length > 0) {
            const spacePrivacyInfo = privacyLevel.find(privacy => {
                return privacy.id === spaceInfo.privacy_level;
            });

            setSpacePrivacyLevel(spacePrivacyInfo.level);
        }
    }, [spaceInfo, privacyLevel]);

    const handleContentOptionsClick = e => {
        setIsContentOptions(!isContentOptions);
        setAnchorEl(e.currentTarget);
    };

    const handleContentOptionsClose = () => {
        setIsContentOptions(false);
        setAnchorEl(null);
    };

    const handleSelfMuteButtonClick = () => {
        //내 세션정보 가져오기
        const currentMuted = spaceAttendeesStatus[currentUser.id]?.mute;
        onClickMicButton(!currentMuted);
    };

    const handleSelfSpeakerButtonClick = () => {
        onClickSpeakerButton(!isPlaySound);
    };

    const handleInputSettingsModalOpen = () => {
        setIsInputSettingsOpen(true);
    };

    const handleExportReportOpen = () => {
        setIsExportReportModal(true);
    };

    const toggleExitModal = () => {
        setIsExit(!isExit);
    };

    const closeContentUploadModal = () => {
        setIsContentUploadModal(false);
    };

    const handleAutoOpenContent = (contentID) => {
        notifyOpenContent(windowInfo.active_window, contentID);
    };

    const toggleControlMenuOpen = () => {
        if (isContentList) {
            onContentListOpen();
        }
        setIsControlMenu(!isControlMenu);
    };

    const handleMobileContentListOpen = () => {
        if (isControlMenu) {
            setIsControlMenu(false);
        }
        onContentListOpen();
    };

    const handleTitleClick = () => {
        setIsOpenDetail(true);
    };

    const handleCloseDetail = () => {
        setIsOpenDetail(false);
    };

    const handleCamOpen = () => {
        // camera가 이미 열려 있으면 return
        if (videoSource === 'camera') return;
        closeTargetTypeContent('screen_share');

        setScreenShareTrack(null);

        dispatch(setVideoSource('camera'));
    };

    const handleScreenShareOpen = async () => {
        try {
            if (!isStreamingAvailable)
                return alert('you are the only one in the space, can not streaming');
            // camera가 열려 있으면 close
            closeTargetTypeContent('camera');

            const stream = await navigator.mediaDevices.getDisplayMedia(screenShareOption);

            setScreenShareTrack(stream.getVideoTracks()[0]);

            dispatch(setVideoSource('screen_share'));
        } catch (error) {
            console.log(error);
            if (error?.name === 'NotAllowedError') {
                dispatch(setVideoSource('null'));
            }
        }
    };

    const closeTargetTypeContent = targetType => {
        const targetContent = contents.find(content => {
            return content.info.type === targetType && content.open_by.id === currentUser.id;
        });

        if (targetContent) {
            // content가 윈도우상에 열려있는지 확인
            const windowContentIndex = findWindowContentIndex(
                windowInfo.contents,
                targetContent.info.id,
            );

            if (windowContentIndex === -1) {
                console.log('닫기 - 헤더1');
                notifyCloseContent(null, targetContent.info.id);
            } else {
                console.log('닫기 - 헤더2');
                // 닫으려는 콘텐츠가 윈도우상에 열려있는 경우
                notifyCloseContent(windowContentIndex, targetContent.info.id);
            }
        }
    };

    const handleDevicePermissionChange = deviceType => {
        navigator.permissions
            .query({ name: deviceType === 'mic' ? 'microphone' : deviceType })
            .then(permissionStatus => {
                permissionStatus.onchange = async () => {
                    //로컬 디바이스 목록 가져오기
                    const devicesList = await getDevicesList();
                    if (permissionStatus.state === 'granted') {
                        // camera 권한이 granted됐을 때 처리
                        dispatch(
                            updateSpaceLocalDevice({
                                deviceType: deviceType,
                                data: devicesList.camList,
                            }),
                        );
                        // dispatch(updateSpaceLocalDevice({ deviceType: 'mic', data: devicesList.micList }));
                        dispatch(
                            setSpaceSelectedDeviceID({
                                deviceType: deviceType,
                                data: { deviceId: devicesList.camList[0].deviceId },
                            }),
                        );
                        setIsDeviceGranted({ ...isDeviceGranted, [deviceType]: true });
                    } else {
                        // camera 권한이 denied됐을 때 처리
                        dispatch(updateSpaceLocalDevice({ deviceType: deviceType, data: [] }));
                        dispatch(
                            setSpaceSelectedDeviceID({
                                deviceType: deviceType,
                                data: { deviceId: null },
                            }),
                        );
                        setIsDeviceGranted({ ...isDeviceGranted, [deviceType]: false });
                    }
                };
            });
    };

    const handleOpenUploadModal = () => {
        const dummy = createDummyContent(currentUser.space_privacy_levels, currentUser);
        setContent(dummy);
        // setIsOpenDetail(true);
        setIsContentUploadModal(true);
    };

    /////////////////////
    // Rendering logic //
    /////////////////////
    const renderContentOptions = () => {
        let result = [];
        result.push(
            {
                title: <span className="Body1">Cloud</span>,
                onClick: () => {
                    setIsOpenContentSearch(true);
                },
            },
            {
                title: <span className="Body1">Local</span>,
                onClick: () => handleOpenUploadModal(),
            },
        );

        if (camList.length > 0) {
            result.push({
                title: <span className="Body1">Cam</span>,
                onClick: () => handleCamOpen(),
            });
        }
        result.push({
            title: <span className="Body1">Screen Share</span>,
            onClick: () => handleScreenShareOpen(),
        });
        return result;
    };

    const renderMoreOption = () => {
        let result = [];
        result.push({
            title: <span className="Body1">Input Setting</span>,
            onClick: handleInputSettingsModalOpen,
        });
        result.push({
            title: <span className="Body1">Report</span>,
            onClick: handleExportReportOpen,
        });
        return result;
    };

    const renderExitMessageBox = () => {
        if (!isExit && !isEndSpace) return;
        if (isExit) {
            //control이 있는 상태에서는 End Space 메시지 박스 출력
            if (spaceController === currentUser.id) {
                return (
                    <MessageBox
                        title="End Space"
                        description="Would you like to end the space? If you don’t want, you can just leave the space."
                        buttonText1="End"
                        buttonText2="Leave"
                        isOpen={isExit}
                        buttonCount={3}
                        onClick1={() => setIsEndConfirmOpen(true)}
                        onClick2={onExitSpace}
                        onCancel={toggleExitModal}
                    />
                );
            }

            // control이 없는 상태에서는 Leave Space 메시지 박스 출력
            return (
                <MessageBox
                    title="Leave Space"
                    description="Would you like to leave the space?"
                    buttonText1="Leave"
                    isOpen={isExit}
                    buttonCount={2}
                    onClick={onExitSpace}
                    onCancel={toggleExitModal}
                />
            );
        }

        if (isEndSpace) {
            return (
                <MessageBox
                    title="Space Ended"
                    description="The space was terminated by the owner. You will be moved to the lobby"
                    isOpen={isEndSpace}
                    onClick={onExitSpace}
                />
            );
        }
    };

    // isController가 true인 사용자와 아닌 사용자를 분리
    const controllersID = Object.keys(spaceAttendees).filter(userID => userID === spaceController);
    const nonControllersID = Object.keys(spaceAttendees).filter(
        userID => userID !== spaceController,
    );

    return (
        <>
            {display === 'desktop' && (
                <div className="TopBarContainer">
                    <div className={styles.ContentControl}>
                        <StyledToolTip title="Content List" arrow>
                            <button
                                className={
                                    styles.SideButton +
                                    ' ' +
                                    (isContentList ? styles.SideButtonOn : '')
                                }
                                onClick={onContentListOpen}
                                disabled={isSplitView && spaceController !== currentUser.id}
                            >
                                {isContentList ? (
                                    <SidebarLeftIcon size={32} color={'#2D3E60'} />
                                ) : (
                                    <SidebarRightIcon size={32} color={'#2D3E60'} />
                                )}
                            </button>
                        </StyledToolTip>
                        <StyledToolTip title="Content" arrow>
                            <div
                                className={`${
                                    spaceController !== currentUser.id ? styles.BtnDisabled : ''
                                } ${styles.ContentOption}`}
                                onClick={e => e.stopPropagation()}
                            >
                                <button
                                    onClick={e => {
                                        handleContentOptionsClick(e);
                                    }}
                                >
                                    <OpenFile size={28} color={'#2D3E60'} />
                                </button>
                            </div>
                        </StyledToolTip>
                        {isContentOptions ? (
                            <OptionDropDown
                                isMoreOptions={isContentOptions}
                                closeMoreOptions={handleContentOptionsClose}
                                childNodes={renderContentOptions()}
                                anchorEl={anchorEl}
                                margin={'12px'}
                                horizontalBoxPosition="left"
                            />
                        ) : null}
                        <StyledToolTip title="Control" arrow>
                            <button
                                className={styles.SpaceButton}
                                onClick={onTakeControl}
                                disabled={spaceController === currentUser.id}
                            >
                                <span className="ButtonText2">Control</span>
                            </button>
                        </StyledToolTip>
                    </div>
                    <div className={styles.SpaceInfo} onClick={handleTitleClick}>
                        <div className={`isOverFlow TextEllipsis ButtonText1`}>
                            {spaceInfo.title}
                        </div>
                        <div className={`Stylized_Caption1`}>
                            Privacy Level : {spacePrivacyLevel}
                        </div>
                    </div>

                    <div className={styles.Attendees}>
                        <div className={styles.AvatarList}>
                            {[...controllersID, ...nonControllersID].map(attendeeID => (
                                <div key={attendeeID} className="pulse-animation-container">
                                    {/* <AttendeePulse volume={spaceAttendeesStatus[attendeeID]?.mic_volume}/>
                            <AttendeeAvatar user={spaceAttendees[attendeeID].info}/> */}
                                    <AttendeeAvatar userId={attendeeID} />
                                </div>
                            ))}
                        </div>
                        <button
                            className={styles.SpaceButton}
                            onClick={() => setIsAttendeesModal(!isAttendeesModal)}
                        >
                            <span className="ButtonText2">Share</span>
                        </button>
                    </div>
                    <div className={styles.SpaceControl}>
                        <StyledToolTip title="Speaker" arrow>
                            <button
                                className={`SpaceSettingButton ${
                                    isPlaySound ? '' : 'SpaceSettingButtonDisabled'
                                }`}
                                onClick={() => handleSelfSpeakerButtonClick()}
                            >
                                <span className={styles.SoundIcon}>
                                    {isPlaySound ? (
                                        <Speaker2 color="#4c4c4c" size={24} />
                                    ) : (
                                        <SpeakerDisabled color="#ea3423" size={24} />
                                    )}
                                </span>
                            </button>
                        </StyledToolTip>
                        <StyledToolTip title="Mic" arrow>
                            <button
                                className={`SpaceSettingButton ${
                                    spaceAttendeesStatus[currentUser.id]?.mute
                                        ? 'SpaceSettingButtonDisabled'
                                        : ''
                                }`}
                                onClick={() => handleSelfMuteButtonClick()}
                            >
                                <span className={styles.SoundIcon}>
                                    {spaceAttendeesStatus[currentUser.id]?.mute ? (
                                        <MicrophoneDisabled color="#ea3423" size={24} />
                                    ) : (
                                        <Microphone color="#4c4c4c" size={24} />
                                    )}
                                </span>
                            </button>
                        </StyledToolTip>
                        <div className={`SpaceSettingButton`}>
                            <MoreOptionDropDown
                                margin={'12px'}
                                onMoreOptionClick={() => {}}
                                childNodes={renderMoreOption()}
                                disableButtonRipple={true}
                            />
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
            )}
            {/* mobile responsive component*/}
            {(display === 'mobile' || display === 'tablet') && (
                <>
                    <SpaceHeaderMobile
                        onContentListOpen={handleMobileContentListOpen}
                        isContentList={isContentList}
                        isControlMenu={isControlMenu}
                        onControlMenuOpen={toggleControlMenuOpen}
                        onTakeControl={onTakeControl}
                    />
                    {
                        <ContentListMobile
                            isContentList={isContentList}
                            onContentListOpen={onContentListOpen}
                            onOpenCloud={() => setIsOpenContentSearch(true)}
                            onOpenLocal={() => setIsContentUploadModal(true)}
                            onOpenCamera={handleCamOpen}
                            onOpenScreenShare={handleScreenShareOpen}
                        />
                    }
                    {isControlMenu && (
                        <SpaceControlMobile
                            onInputSettingsOpen={handleInputSettingsModalOpen}
                            onExportReportOpen={handleExportReportOpen}
                            onClickSpeakerButton={handleSelfSpeakerButtonClick}
                            onClickMicButton={handleSelfMuteButtonClick}
                            onClickExit={toggleExitModal}
                            onClickShareButton={() => setIsAttendeesModal(!isAttendeesModal)}
                        />
                    )}
                </>
            )}
            {isAttendeesModal ? (
                <AttendeesModal
                    isOpen={isAttendeesModal}
                    onClose={() => setIsAttendeesModal(!isAttendeesModal)}
                    setNotificationStatus={setNotificationStatus}
                />
            ) : null}
            {isInputSettingsOpen ? (
                <InputSettingModal
                    isOpen={isInputSettingsOpen}
                    onClose={() => setIsInputSettingsOpen(false)}
                    isDeviceGranted={isDeviceGranted}
                />
            ) : null}
            {isExportReportModal === true ? (
                <ExportReport
                    isOpen={isExportReportModal}
                    handleClose={() => setIsExportReportModal(false)}
                    spaceInfo={spaceInfo}
                    attendees={spaceAttendees}
                    contents={contents}
                />
            ) : null}
            {renderExitMessageBox()}
            {isEndConfirmOpen ? (
                <MessageBox
                    isOpen={isEndConfirmOpen}
                    title="Notice"
                    description="This will end the space for everyone. Are you sure?"
                    buttonCount={2}
                    onCancel={() => setIsEndConfirmOpen(false)}
                    onClick={onEndSpace}
                    buttonText1="OK"
                />
            ) : null}
            {isOpenContentSearch ? (
                <ContentsSearchModal
                    isOpen={isOpenContentSearch}
                    onClose={() => setIsOpenContentSearch(false)}
                    spaceID={spaceInfo.id}
                />
            ) : null}
            {isContentUploadModal ? (
                <ContentDetail
                    content={content}
                    isOwner={content?.creator_id === currentUser.id || !content?.id ? true : false}
                    userPrivacyLevels={currentUser.content_privacy_levels}
                    userAssignedGroups={currentUser.assigned_groups}
                    isOpen={isContentUploadModal}
                    handleClose={closeContentUploadModal}
                    handleAutoOpenContent={handleAutoOpenContent}
                />
            ) : null}
            {isOpenDetail && (
                <SpaceDetail
                    space={{ ...spaceInfo, privacy_level: spacePrivacyLevel, creator: spaceHost }}
                    userPrivacyLevels={currentUser.space_privacy_levels}
                    userAssignedGroups={currentUser.assigned_groups}
                    isOpen={isOpenDetail}
                    isDisableJoin={true}
                    isOwner={spaceHost === currentUser.id}
                    handleClose={handleCloseDetail}
                    setIsRefresh={setIsRefresh}
                />
            )}
        </>
    );
}

export default React.memo(SpaceHeader);
