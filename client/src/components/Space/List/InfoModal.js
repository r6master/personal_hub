import * as React from 'react';
import BaseFrameModal from './SpacesModalFrame';
import UserAvatar from '../../Common/ETC/UserAvatar';
import UserAvatarGroup from '../../Common/ETC/UserAvatarGroup';
import { useHistory } from 'react-router-dom';
import { getLocalTime } from '../../../utils/getLocalTime';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import useDisplay from '../../../utils/CustomHooks/useDisplay';

const InfoModal = props => {
    const { onClose, space } = props;
    const history = useHistory();
    const {display} = useDisplay();
    const checkSpacePrivacy = privacyLevel => {
        switch (privacyLevel) {
            case 'PRIVATE':
                return <PrivateIcon color="#B8BEC5" size={16} />;
            case 'PUBLIC':
                return <PublicIcon color="#B8BEC5" size={16} />;
            default:
                return '';
        }
    };

    const handleClick = () => {
        history.push({
            pathname: `/space/view`,
            search: `?space_id=${space.id}`,
        });
    };

    const renderContents = (
        <div className="SpaceInfoModal">
            <div className="SpaceInfos">
                <label className="Body2 TextClip">{space.company_name}</label>
                <div className="SpaceTitle Title2">
                    <span className="TextClip">
                        {space.title}
                        {checkSpacePrivacy(space.privacy_level)}
                    </span>
                </div>
                <label className="Body2 TextClip">{`Created at ${space.time_created && getLocalTime(space.time_created).daysAgo
                    }`}</label>
                {space.description && (
                    <label className="Body2 SpaceDescription TextClip">{space.description}</label>
                )}
            </div>
            <div className="Users">
                <div className="Owner">
                    <label className="Title Body2">Host</label>
                    <UserAvatar user={space.creator} size={40} />
                </div>
                <div className="Attendee">
                    <label className="Title Body2">Participants</label>
                    <div className="Avatars">{space.users &&
                        <UserAvatarGroup
                            users={space.users}
                            size={40}
                            maxCnt={5}
                        />}
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <>
            <BaseFrameModal
                title="Space Detail"
                confirmButtonText={'Join'}
                contents={renderContents}
                isOpen={space ? true : false}
                isClose={true}
                onClick={onClose}
                onConfirm={handleClick}
                width={display === 'mobile' ? '100%' : '36.25rem'}
                action={null}
                isDisabled={false}
            />
        </>
    );
};

export default InfoModal;
