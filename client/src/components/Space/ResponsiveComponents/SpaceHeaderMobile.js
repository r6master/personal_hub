import React from 'react';
import MenuHamburger from '../../Common/Icon/MenuHamburger';
import styles from '../Style/SpaceResponsive.module.css';
import { useSelector } from 'react-redux';
import AttendeeAvatar from '../Space/AttendeeAvatar';
import MoreVert from '@mui/icons-material/MoreVert';
import Cross from '../../Common/Icon/Cross';
import SpaceInfoModal from '../View/SpaceInfoModal';

function SpaceHeaderMobile({ onContentListOpen, isContentList, isControlMenu,onTakeControl ,onControlMenuOpen }) {
    const spaceInfo = useSelector(state => state.space.info);
    const controller = useSelector(state => state.space.controller);
    const privacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const currentUserId = useSelector(state => state.current_user.data.id);
    const [spacePrivacyLevel, setSpacePrivacyLevel] = React.useState('');
    const [showSpaceInfo, setShowSpaceInfo] = React.useState(false)


    React.useEffect(() => {
        if (spaceInfo.privacy_level && privacyLevel.length > 0) {
            const spacePrivacyInfo = privacyLevel.find(privacy => {
                return privacy.id === spaceInfo.privacy_level;
            });

            setSpacePrivacyLevel(spacePrivacyInfo.level);
        }
    }, [spaceInfo, privacyLevel]);

    const handleTitleClick = () => {
        setShowSpaceInfo(!showSpaceInfo);
    }

    return (
        <>
        <div>
            <div className={styles.SpaceHeaderMobile}>
                <button className={styles.SpaceHeaderButtonMobile} onClick={onContentListOpen}>
                    {<MenuHamburger size={40}  color={isContentList ? '#e6e6e6' : ''}/>}
                </button>

                <button
                    className={styles.SpaceButtonMobile}
                    onClick={onTakeControl}
                    disabled={controller === currentUserId}
                >
                    <span className="ButtonText2">Control</span>
                </button>
                <div className={styles.SpaceTitleMobile} onClick={handleTitleClick}>
                    <div className={`isOverFlow multi-ellipsis ButtonText`}>{spaceInfo.title}</div>
                    {/* <div className={`Stylized_Caption1`}>Privacy Level : {spacePrivacyLevel}</div> */}
                </div>
                
                <div className={styles.PulseAnimationContainer}>
                    <AttendeeAvatar userId={controller} size={40} />
                </div>
                <button className={styles.SpaceHeaderButtonMobile} onClick={onControlMenuOpen}>
                    <MoreVert fontSize={'large'} sx={{color: isControlMenu ? '#e6e6e6' : '#000000'}}/>
                </button>
            </div>
        </div>
        {showSpaceInfo ? <SpaceInfoModal isOpen={showSpaceInfo} onClose={handleTitleClick} privacyLevel={spacePrivacyLevel}/> : null}
        </>
    );
}

export default SpaceHeaderMobile;
