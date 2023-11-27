import React from 'react';
import styles from '../Style/Space.module.css';
import { StyledToolTip } from '../../Common/Style/CommonComponentStyle';
import { useDispatch, useSelector } from 'react-redux';
import MicrophoneDisabled from '../../Common/Icon/MicrophoneDisabled';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import Leave from '../../Common/Button/Leave';
import { setVideoSource, setSpaceSelectedDeviceID, updateSpaceUser, updateSpaceLocalDevice } from '../../../actions';
import UserAvatar from '../../Common/ETC/UserAvatar';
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
import ContentsSearchModal from '../View/Contents/ContentsSearchModal';
import ExportReportModal from '../View/ExportReportModal';

import SpaceUpload from './SpaceUpload';
import { notifyCloseContent } from '../socket';
import { findWindowContentIndex } from '../../../utils/getWindowInfo';
import { getDevicesList } from '../../../utils/getDevicesList';
import Crown from '../../Common/Icon/Crown';

function SpaceHeader({
    onClickSpeakerButton,
    onClickMicButton,
    onExitSpace,
    onEndSpace,
    onContentListOpen,
    onTakeControl,
    setNotificationStatus,
    isPlaySound,
    isSendAudio,
    isSplitView,
    isContentList,
    isEndSpace,
    setScreenShareTrack
}) {
    const dispatch = useDispatch();

    const space = useSelector(state => state.space);
    const contents = useSelector(state => state.space.contents)
    const currentUser = useSelector(state => state.current_user);
    const privacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const isStreamingAvailable = useSelector(state => space.status.is_streaming_available);
    
    const [isAttendeesModal, setIsAttendeesModal] = React.useState(false);
    const [isInputSettingsOpen, setIsInputSettingsOpen] = React.useState(false);
    const [isEndConfirmOpen, setIsEndConfirmOpen] = React.useState(false);
    const [isExportReportModal, setIsExportReportModal] = React.useState(false);
    const [isExit, setIsExit] = React.useState(false);
    const [isContentOptions, setIsContentOptions] = React.useState(false);
    const [anchorEl, setAnchorEl] = React.useState(null);
   
    const [isOpenContentSearch, setIsOpenContentSearch] = React.useState(false);
    const [spacePrivacyLevel, setSpacePrivacyLevel] = React.useState('');
    const [isContentUploadModal, setIsContentUploadModal] = React.useState(false);
    const [camList, setCamList] = React.useState([]);
    const [isDeviceGranted, setIsDeviceGranted] = React.useState({microphone:false,camera:false})

    const screenShareOption = {
        audio: false, 
        video: true
    }

    React.useEffect(()=> {
        // cam, mic의 permission status 변경을 감지
        handleDevicePermissionChange('camera')
        handleDevicePermissionChange('mic')
    },[])
    
    React.useEffect(()=> {
        navigator.mediaDevices.enumerateDevices()
        .then(devices => {
          const cameras = devices.filter(device => device.kind === 'videoinput');
          cameras.forEach(camera => {
            setCamList([...camList, camera.label]);
          });
        })
        .catch(error => console.error('카메라 목록을 가져오는 중 에러 발생:', error));
    },[])



    React.useEffect(()=> {
        if(space?.info.privacy_level && privacyLevel.length > 0){
            const spacePrivacyInfo = privacyLevel.find((privacy)=>{
               return privacy.id === space.info.privacy_level
            })

            setSpacePrivacyLevel(spacePrivacyInfo.level)
        }
    },[space, privacyLevel])

    const handleContentOptionsClick = e => {
        setIsContentOptions(!isContentOptions);
        setAnchorEl(e.currentTarget);

    };

    const handleContentOptionsClose = () => {
        setIsContentOptions(false);
        setAnchorEl(null);
    };

    const handleMicButtonClick = value => {
        onClickMicButton(value);
    };

    const handleInputSettingsModalOpen = () => {
        setIsInputSettingsOpen(true);
    };

    const handleExportReportOpen =() => {
        setIsExportReportModal(true)
    }

    const toggleExitModal = () => {
        setIsExit(!isExit);
    };

    const closeContentModal = () =>{
        setIsContentUploadModal(false)
    }

    const handleCamOpen = () => {
        closeTargetTypeContent('screen_share');
        
        setScreenShareTrack(null);

        dispatch(setVideoSource('camera'));
    }

    const handleScreenShareOpen = async() => {
     
try{
    if(!isStreamingAvailable)return alert('you are the only one in the space, can not streaming')
    // camera가 열려 있으면 close
    closeTargetTypeContent('camera');

    const stream = await navigator.mediaDevices.getDisplayMedia(screenShareOption);

        setScreenShareTrack(stream.getVideoTracks()[0]);
        
        dispatch(setVideoSource('screen_share'));
}catch(error){
    console.log(error)
    if(error?.name ==='NotAllowedError'){
        dispatch(setVideoSource('null'));
    }
}

    }

    // const getScreenShareStream = async() => {
    //     try {
    //         const stream = await navigator.mediaDevices.getDisplayMedia(screenShareOption);
    //         return stream.getVideoTracks()[0];
    //     } catch (error) {
    //         console.log(error);
    //         return null;    
    //     }
    // }

    const closeTargetTypeContent = (targetType) => {
        const targetContent = contents.find(content => {
            return content.info.type === targetType && content.open_by.id === currentUser.data.id
        });

        if(targetContent){
            // content가 윈도우상에 열려있는지 확인
            const windowContentIndex = findWindowContentIndex(windowInfo.contents,targetContent.info.id);

            if(windowContentIndex === -1){
                console.log('닫기 - 헤더1')
                notifyCloseContent(null, targetContent.info.id);
    
            } else {
                console.log('닫기 - 헤더2')
                // 닫으려는 콘텐츠가 윈도우상에 열려있는 경우
                notifyCloseContent(windowContentIndex, targetContent.info.id);
            }
        }
    }

    const handleDevicePermissionChange = (deviceType) => {
        navigator.permissions
  .query({ name: deviceType === 'mic' ? 'microphone' : deviceType })
  .then((permissionStatus) => {
    permissionStatus.onchange =async () => {
        //로컬 디바이스 목록 가져오기
        const devicesList = await getDevicesList();
        if(permissionStatus.state ==='granted'){
            // camera 권한이 granted됐을 때 처리
            dispatch(updateSpaceLocalDevice({ deviceType: deviceType, data: devicesList.camList }));
            // dispatch(updateSpaceLocalDevice({ deviceType: 'mic', data: devicesList.micList }));
            dispatch(
                setSpaceSelectedDeviceID({
                    deviceType: deviceType,
                    data: {deviceId: devicesList.camList[0].deviceId}
                }),
            );
            setIsDeviceGranted({...isDeviceGranted,[deviceType]:true});

        } else {
            // camera 권한이 denied됐을 때 처리
            dispatch(updateSpaceLocalDevice({ deviceType: deviceType, data: [] }));
            dispatch(
                setSpaceSelectedDeviceID({
                    deviceType: deviceType,
                    data: {deviceId: null}
                }),
            );
            setIsDeviceGranted({...isDeviceGranted,[deviceType]:false});
        }
    };
  });
    }


/////////////////////
// Rendering logic //
/////////////////////
    const renderContentOptions = () => {
        let result = [];
        result.push(
            {
                title: <span className="Body1">Cloud</span>,
                onClick: ()=> {setIsOpenContentSearch(true)},
            },
            {
                title: <span className="Body1">Local</span>,
                onClick: ()=>setIsContentUploadModal(true),
            });

        if(camList.length > 0) {
            result.push(
            {
                title: <span className="Body1">Cam</span>,
                onClick: ()=>handleCamOpen(),
            });
        }
        result.push(
            {
                title: <span className="Body1">Screen Share</span>,
                onClick: ()=> handleScreenShareOpen(),
            },
        );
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

    const renderAvatar = space => {
        //test dummy 
        // space['attendees'] = {
        //     '1384ee40-0910-4f98-95c9-75e9dd278a2e': {
        //       info: {
        //         id: '1384ee40-0910-4f98-95c9-75e9dd278a2e',
        //         first_name: 'admin',
        //         last_name: 'zinnotech1',
        //         email: 'admin@zinnotech.com',
        //         profile_url: null
        //       },
        //       time_entry: '2023-11-27T05:03:54.834Z',
        //       module_name: 'web',
        //       agora: {
        //         uid: 1
        //       },
        //       border_color: 'DA4453'
        //     },
        //     '1384ee40-0910-4f98-95c9-75e9dd278a2z': {
        //       info: {
        //         id: '1384ee40-0910-4f98-95c9-75e9dd278a2z',
        //         first_name: 'admin',
        //         last_name: 'zinnotech2',
        //         email: 'admin@zinnotech.com',
        //         profile_url: null
        //       },
        //       time_entry: '2023-11-27T05:03:54.834Z',
        //       module_name: 'web',
        //       agora: {
        //         uid: 1
        //       },
        //       border_color: 'DA4453'
        //     },
        //     '1384e40-0910-4f98-95c9-75e9dd278a2e': {
        //       info: {
        //         id: '1384e40-0910-4f98-95c9-75e9dd278a2e',
        //         first_name: 'admin',
        //         last_name: 'zinnotech3',
        //         email: 'admin@zinnotech.com',
        //         profile_url: null
        //       },
        //       time_entry: '2023-11-27T05:03:54.834Z',
        //       module_name: 'web',
        //       agora: {
        //         uid: 1
        //       },
        //       border_color: 'DA4453'
        //     },
        //     '1384ee40-0910-4f98-95s9-75e9dd278a2e': {
        //       info: {
        //         id: '1384ee40-0910-4f98-95s9-75e9dd278a2e',
        //         first_name: 'admin',
        //         last_name: 'zinnotech4',
        //         email: 'admin@zinnotech.com',
        //         profile_url: null
        //       },
        //       time_entry: '2023-11-27T05:03:54.834Z',
        //       module_name: 'web',
        //       agora: {
        //         uid: 1
        //       },
        //       border_color: 'DA4453'
        //     },
        //     '1384ea40-0910-4f98-95c9-75e9dd278a2e': {
        //       info: {
        //         id: '1384ea40-0910-4f98-95c9-75e9dd278a2e',
        //         first_name: 'admin',
        //         last_name: 'zinnotech5',
        //         email: 'admin@zinnotech.com',
        //         profile_url: null
        //       },
        //       time_entry: '2023-11-27T05:03:54.834Z',
        //       module_name: 'web',
        //       agora: {
        //         uid: 1
        //       },
        //       border_color: 'DA4453'
        //     },
        //     '1384ve40-0910-4f98-95c9-75e9dd278a2e': {
        //       info: {
        //         id: '1384ve40-0910-4f98-95c9-75e9dd278a2e',
        //         first_name: 'admin',
        //         last_name: 'zinnotech6',
        //         email: 'admin@zinnotech.com',
        //         profile_url: null
        //       },
        //       time_entry: '2023-11-27T05:03:54.834Z',
        //       module_name: 'web',
        //       agora: {
        //         uid: 1
        //       },
        //       border_color: 'DA4453'
        //     }
        // }
        if (Object.keys(space.attendees).length === 0) return;

        try {
            const result = [];

            if (space && Object.keys(space.attendees).indexOf(space.controller) >= 0) {
                result.push(
                    <div key={space.controller} className="Avatar" style={{position:'relative'}}>
                        <div className={styles.ControllerCrown}>
                            <Crown/>
                        </div>
                        <UserAvatar
                            user={{
                                first_name: space.attendees[space.controller].info.first_name,
                                last_name: space.attendees[space.controller].info.last_name,
                                profile_url: space.attendees[space.controller].info.profile_url,
                            }}
                            size={50}
                            // isController={true}
                            borderColor={space.attendees[space.controller].border_color}
                        />
                    </div>,
                );
            }

            let ncUser = [];
            for (let key in space.attendees) {
                if (key !== space.controller) {
                    ncUser.push({ ...space.attendees[key].info, id: key, border_color:space.attendees[key].border_color });
                }
            }

            const ncUserLimit = 4;
            const tmp = ncUser.slice(ncUserLimit - 1);
            const userTitle = tmp.map((t, i) => (
                <div key={i}>{`${t.first_name} ${t.last_name} \n`}</div>
            ));

            for (let i = 0; i < ncUser.length; i++) {
                // 최대 표시 인원 초과 사용자 카운트 표시 
                if (i === ncUserLimit - 1 && ncUser.length > ncUserLimit) {
                    result.push(
                        <div key={ncUser[i].id}>
                            <StyledToolTip title={userTitle} arrow>
                                <div className={styles.CountAvatar}>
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
                        borderColor={ncUser[i].border_color}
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

    const renderExitMessageBox = () => {
        if (!isExit && !isEndSpace) return;
        if (isExit) {
            //control이 있는 상태에서는 End Space 메시지 박스 출력
            if (space.controller === currentUser.data.id) {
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

    return (
        <div className="TopBarContainer">
            <div className={styles.ContentControl}>
                <StyledToolTip title="Content List" arrow>
                    <button
                        className={
                            styles.SideButton + ' ' + (isContentList ? styles.SideButtonOn : '')
                        }
                        onClick={onContentListOpen}
                        disabled={isSplitView && space.controller !== currentUser.data.id}
                    >
                        {isContentList ? (
                            <SidebarLeftIcon size={32} color={'#2D3E60'} />
                        ) : (
                            <SidebarRightIcon size={32} color={'#2D3E60'} />
                        )}
                    </button>
                </StyledToolTip>
                <StyledToolTip
                    title="Content"
                    arrow
                >
                    <div className={`${space.controller !== currentUser.data.id ? styles.BtnDisabled : ''} ${styles.ContentOption}`} onClick={e => e.stopPropagation()}>
                        <button
                            onClick={e => {
                                handleContentOptionsClick(e);
                            }}
                        >
                            <OpenFile size={28} color={'#2D3E60'}/>
                        </button>
          
                    </div>
                </StyledToolTip>
                {isContentOptions ?<OptionDropDown
                            isMoreOptions={isContentOptions}
                            closeMoreOptions={handleContentOptionsClose}
                            childNodes={renderContentOptions()}
                            anchorEl={anchorEl}
                            margin={'12px'}
                            horizontalBoxPosition="left"
                        /> : null}
                <StyledToolTip title="Control" arrow>
                    <button
                        className={styles.SpaceButton}
                        onClick={onTakeControl}
                        disabled={space.controller === currentUser.data.id}
                    >
                        <span className="ButtonText2">Control</span>
                    </button>
                </StyledToolTip>
            </div>
            <div className={styles.SpaceInfo}>
                    <div className={`isOverFlow TextEllipsis ButtonText1`}>{space.info.title}</div>
                    <div className={`Stylized_Caption1`}>Privacy Level : {spacePrivacyLevel}</div>
            </div>

            <div className={styles.Attendees}>
                <div className={styles.AvatarList}>{space && renderAvatar(space)}</div>
                <button
                        className={styles.SpaceButton}
                        onClick={() => setIsAttendeesModal(!isAttendeesModal)}
                        // disabled={space.controller === currentUser.data.id}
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
                        onClick={() => {
                            dispatch(
                                setSpaceSelectedDeviceID({ deviceType: 'speaker', data: !isPlaySound }),
                            );
                            onClickSpeakerButton(!isPlaySound);
                        }}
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
                            isSendAudio ? '' : 'SpaceSettingButtonDisabled'
                        }`}
                        onClick={() => handleMicButtonClick(!isSendAudio)}
                    >
                        <span className={styles.SoundIcon}>
                            {!isSendAudio ? 
                                (<MicrophoneDisabled color="#ea3423" size={24} />) :
                                (<Microphone color="#4c4c4c" size={24} />)}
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
                    isDeviceGranted={isDeviceGranted}
                />
            ) : null}
                        {isExportReportModal ? (
                    <ExportReportModal
                        isOpen={isExportReportModal}
                        onClose={() => setIsExportReportModal(false)}               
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
                        onClose={()=> setIsOpenContentSearch(false)}
                        spaceID={space.id}
                    />
                ) : null}
                                {isContentUploadModal ? (
                    <SpaceUpload 
                    setNotificationStatus={setNotificationStatus}
                        isContentUploadModal={isContentUploadModal}
                        onCloseModal={closeContentModal}
                        />
                ) : null}
                     
        </div>
    );
}

export default SpaceHeader;
