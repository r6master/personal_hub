import React from 'react';
import styles from '../Style/Space.module.css';
import { StyledToolTip } from '../../Common/Style/CommonComponentStyle';
import { useDispatch, useSelector } from 'react-redux';
import MicrophoneDisabled from '../../Common/Icon/MicrophoneDisabled';
import MoreOptionDropDown from '../../Common/ETC/MoreOptionDropDown';
import Leave from '../../Common/Button/Leave';
import StyledTooltipItem from '../../Common/ETC/StyledTooltipItem';
import { setSpaceLocalDevice, updateSpaceUser } from '../../../actions';
import UserAvatar from '../../Common/ETC/UserAvatar';
import AttendeesModal from '../View/AttendeesModal';
import InputSettingModal from '../View/InputSettingModal';
import MessageBox from '../../Common/Modal/MessageBox';
import FileOpenIcon from '@mui/icons-material/FileOpen';
import OptionDropDown from '../../Common/ETC/OptionDropDown';
import SpeakerDisabled from '../../Common/Icon/SpeakerDisabled';
import Speaker2 from '../../Common/Icon/Speaker2';
import SidebarRightIcon from '../../Common/Icon/SidebarRightArrow';
import SidebarLeftIcon from '../../Common/Icon/SidebarLeftArrow';
import ChevronRightIcon from '../../Common/Icon/ChevronRight';
import Microphone from '../../Common/Icon/Microphone';

function SpaceHeader({
    onClickSpeakerButton,
    onClickMicButton,
    onExitSpace,
    onEndSpace,
    onContentListOpen,
    onTakeControl,
    setNotificationStatus,
    isSound,
    isMute,
    isSplitView,
    isContentList,
    isEndSpace,
}) {
    const dispatch = useDispatch();

    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user);

    const [isAttendeesModal, setIsAttendeesModal] = React.useState(false);
    const [isInputSettingsOpen, setIsInputSettingsOpen] = React.useState(false);
    const [isEndConfirmOpen, setIsEndConfirmOpen] = React.useState(false);
    const [isExit, setIsExit] = React.useState(false);
    const [isContentOptions, setIsContentOptions] = React.useState(false);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [openTooltip, setOpenTooltip] = React.useState(false);

    const handleOpenTooltip = () => {
        if (!anchorEl) {
            setOpenTooltip(true);
        }
    };

    const handleContentOptionsClick = e => {
        setIsContentOptions(!isContentOptions);
        setAnchorEl(e.currentTarget);
        setOpenTooltip(false);
    };

    const handleContentOptionsClose = () => {
        setIsContentOptions(false);
        setAnchorEl(null);
    };

    const handleMicButtonClick = value => {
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
        onClickMicButton(value);
    };

    const handleInputSettingsModalOpen = () => {
        setIsInputSettingsOpen(true);
    };

    const toggleExitModal = () => {
        setIsExit(!isExit);
    };

    const renderContentOptions = () => {
        let result = [];
        result.push(
            {
                title: <span className="Body1">Cloud</span>,
                // onClick: handleInputSettingsModalOpen,
            },
            {
                title: <span className="Body1">Local</span>,
                // onClick: handleInputSettingsModalOpen,
            },
            {
                title: <span className="Body1">Cam</span>,
                // onClick: handleInputSettingsModalOpen,
            },
            {
                title: <span className="Body1">Screen Share</span>,
                // onClick: handleInputSettingsModalOpen,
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
        return result;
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
                    open={openTooltip}
                    onOpen={handleOpenTooltip}
                    onClose={() => setOpenTooltip(false)}
                >
                    <div className="ContentOption" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={e => {
                                handleContentOptionsClick(e);
                            }}
                        >
                            <FileOpenIcon />
                        </button>
                        <OptionDropDown
                            isMoreOptions={isContentOptions}
                            closeMoreOptions={handleContentOptionsClose}
                            childNodes={renderContentOptions()}
                            anchorEl={anchorEl}
                            horizontalBoxPosition="left"
                        />
                    </div>
                </StyledToolTip>
                <StyledToolTip title="Control" arrow>
                    <button
                        className={styles.SpaceControlButton}
                        onClick={onTakeControl}
                        disabled={space.controller === currentUser.data.id}
                    >
                        <span className="ButtonText2">Control</span>
                    </button>
                </StyledToolTip>
            </div>
            <div className="SpaceInfo">
                <div className={styles.SpaceInfoBox}>
                    <StyledTooltipItem
                        value={space.info.title}
                        className={`ButtonText1 ${styles.SpaceTitle} `}
                    />
                    <StyledToolTip title={'Participants'} arrow>
                        <button
                            className={`Body2 ${styles.AttendeesButton}`}
                            onClick={() => setIsAttendeesModal(!isAttendeesModal)}
                        >
                            {space.attendees &&
                                (Object.keys(space.attendees).length === 1
                                    ? '1 Participant'
                                    : `${Object.keys(space.attendees).length} Participants`)}
                            <ChevronRightIcon size={16} color="#4C4C4C" />
                        </button>
                    </StyledToolTip>
                </div>
            </div>

            <div className="Attendees">
                <div className={styles.AvatarList}>{space && renderAvatar(space)}</div>
            </div>
            <div className={styles.SpaceControl}>
                <StyledToolTip title="Speaker" arrow>
                    <button
                        className={`SpaceSettingButton ${
                            isSound ? '' : 'SpaceSettingButtonDisabled'
                        }`}
                        onClick={() => {
                            dispatch(
                                setSpaceLocalDevice({ deviceType: 'speaker', data: !isSound }),
                            );
                            onClickSpeakerButton(!isSound);
                        }}
                    >
                        <span className={styles.SoundIcon}>
                            {isSound ? (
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
                            isMute ? 'SpaceSettingButtonDisabled' : ''
                        }`}
                        onClick={() => handleMicButtonClick(!isMute)}
                    >
                        <span className={styles.SoundIcon}>
                            {!isMute ? (
                                <Microphone color="#4c4c4c" size={24} />
                            ) : (
                                <MicrophoneDisabled color="#ea3423" size={24} />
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
        </div>
    );
}

export default SpaceHeader;
