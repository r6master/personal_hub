import React from 'react';
import styles from '../Style/SpaceResponsive.module.css';
import { useSelector } from 'react-redux';
import AttendeeAvatar from '../Space/AttendeeAvatar';

function SpaceControlMobile({
    onInputSettingsOpen,
    onExportReportOpen,
    onClickSpeakerButton,
    onClickMicButton,
    onClickExit,
    onClickShareButton,
}) {
    const spaceAttendees = useSelector(state => state.space.attendees);
    const spaceController = useSelector(state => state.space.controller);
    const isPlaySound = useSelector(state => state.space.status.is_play_sound);
    const spaceAttendeesStatus = useSelector(state => state.space.attendees_status);
    const currentUser = useSelector(state => state.current_user);

    const controllersID = Object.keys(spaceAttendees).filter(userID => userID === spaceController);
    const nonControllersID = Object.keys(spaceAttendees).filter(
        userID => userID !== spaceController,
    );

    const attendeeAvatarBox = user => {
        return (
            <div className={styles.AttendeeAvatarBox} key={user.id}>
                <div className={styles.PulseAnimationContainer}>
                    <AttendeeAvatar userId={user.id} />
                </div>
                <div className={styles.AttendeeDescription}>
                    <span
                        className="Body1"
                        style={{ color: 'black' }}
                    >{`${user.first_name} ${user.last_name}`}</span>
                    <span className="Caption1">{user.email}</span>
                </div>
            </div>
        );
    };

    return (
        <>
            {
                <div className={`${styles.ContainerOnLeft} ${styles.SpaceMenuMobile}`}>
                    <div className={styles.AttendeeListMobile}>
                        <div className={styles.UserMenuTitleBox}>
                            <span className={`Title2 ${styles.MenuTitleMobile}`}>Users</span>
                            <button
                                className={styles.SpaceButtonMobile}
                                onClick={onClickShareButton}
                            >
                                <span className="ButtonText2">Share</span>
                            </button>
                        </div>
                        <div className={styles.AttendeeListContainerMobile}>
                            {[...controllersID, ...nonControllersID].map(attendeeID => (
                                <div key={attendeeID}>
                                    {attendeeAvatarBox(spaceAttendees[attendeeID]?.info)}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={styles.ControlOptions}>
                        <hr style={{ width: '90%' }} />
                        <div className="SpaceControls">
                            <div className={`Title2 ${styles.MenuTitleMobile}`}>Controls</div>
                            <div
                                className={`ButtonText1 ${styles.SpaceMenuItemMobile}`}
                                onClick={onClickSpeakerButton}
                            >
                                {isPlaySound ? 'Speaker Off' : 'Speaker On'}
                            </div>
                            <div
                                className={`ButtonText1 ${styles.SpaceMenuItemMobile}`}
                                onClick={onClickMicButton}
                            >
                                {spaceAttendeesStatus[currentUser.data.id]?.mute
                                    ? 'Unmute'
                                    : 'Mute'}
                            </div>
                            <div
                                className={`ButtonText1 ${styles.SpaceMenuItemMobile}`}
                                onClick={onInputSettingsOpen}
                            >
                                Input Setting
                            </div>
                            <div
                                className={`ButtonText1 ${styles.SpaceMenuItemMobile}`}
                                onClick={onExportReportOpen}
                            >
                                Space Report
                            </div>
                        </div>
                        <hr style={{ width: '90%' }} />
                        <div className="SpaceExit">
                            <div
                                className={`ButtonText1 ${styles.SpaceMenuItemMobile}`}
                                onClick={onClickExit}
                            >
                                Exit / End Space
                            </div>
                        </div>
                    </div>
                </div>
            }
        </>
    );
}

export default SpaceControlMobile;
