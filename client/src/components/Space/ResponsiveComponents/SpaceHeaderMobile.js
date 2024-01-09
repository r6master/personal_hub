import React from 'react';
import MenuHamburger from '../../Common/Icon/MenuHamburger';
import styles from '../Style/SpaceResponsive.module.css';
import { useSelector } from 'react-redux';
import AttendeeAvatar from '../Space/AttendeeAvatar';
import MoreVert from '@mui/icons-material/MoreVert';
function SpaceHeaderMobile({onContentListOpen}) {
    const spaceInfo = useSelector(state => state.space.info);
    const controller = useSelector(state => state.space.controller);
    const privacyLevel = useSelector(state => state.privacy_level.privacy_level);

    const [spacePrivacyLevel, setSpacePrivacyLevel] = React.useState('');

    React.useEffect(() => {
        if (spaceInfo.privacy_level && privacyLevel.length > 0) {
            const spacePrivacyInfo = privacyLevel.find(privacy => {
                return privacy.id === spaceInfo.privacy_level;
            });

            setSpacePrivacyLevel(spacePrivacyInfo.level);
        }
    }, [spaceInfo, privacyLevel]);

    return (
        <div className={styles.SpaceHeaderMobile}>
            <div onClick={onContentListOpen}>
            <MenuHamburger size={40} />
            </div>
            <button
                className={styles.SpaceButtonMobile}
                // onClick={onTakeControl}
                // disabled={spaceController === currentUser.data.id}
            >
                <span className="ButtonText2">Control</span>
            </button>
            <div className={styles.SpaceTitleMobile}>
                <div className={`isOverFlow multi-ellipsis ButtonText`}>{spaceInfo.title}</div>
                <div className={`Stylized_Caption1`}>Privacy Level : {spacePrivacyLevel}</div>
            </div>
            <AttendeeAvatar userId={controller} size={40}/>
            <div>
            <MoreVert fontSize={'large'}/>
            </div>
        </div>
    );
}

export default SpaceHeaderMobile;
