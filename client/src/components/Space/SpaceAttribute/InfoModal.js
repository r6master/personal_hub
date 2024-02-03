import * as React from 'react';
import BaseFrameModal from '../List/SpacesModalFrame';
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

    const renderContents = () => {
        let parent = [];
        let child = [];
        if (space.attributes) {
            for (let attribute of space.attributes) {
                parent.push(attribute.split('|')[0]);
                if(attribute.split('|')[1])
                child.push(attribute.split('|')[1]);
            }
        }

        return (
            <div className="SpaceInfoModal">
                <div className="SpaceInfos">
                    {(parent.length > 0 || child.length > 0) ? 
                        <div className="SpaceAttribute TextClip Body_14pt">
                            <label className="SpaceCustomer">{parent[0]}</label>
                            <label className="AttributeSeparator">|</label>
                            <label className="SpaceMachine">{child.join(',')}</label>
                        </div>
                    : null}
                    <div className="SpaceTitle Title2">
                        <span className="TextClip">
                            {space.title}
                            {checkSpacePrivacy(space.privacy_level)}
                        </span>
                    </div>
                    <label className="Body_14pt TextClip">{`Created at ${
                        space.time_created && getLocalTime(space.time_created).daysAgo
                    }`}</label>
                    {space.description && (
                        <label className="Body_14pt SpaceDescription TextClip">
                            {space.description}
                        </label>
                    )}
                </div>
                <div className="Users">
                    <div className="Owner">
                        {/* TO DO : option 에 따라 원익일땐 Manager 로 명칭 분기 */}
                        <label className="Title Body_14pt">
                            {space.attribute ? 'Manager' : 'Host'}
                        </label>
                        <UserAvatar user={space.creator} size={40} />
                    </div>
                    <div className="Attendee">
                        <label className="Title Body_14pt">
                            {space.users?.length > 1 ? 'Participants' : 'Participant'}
                        </label>
                        <div className="Avatars">
                            {space.users && (
                                <UserAvatarGroup users={space.users} size={40} maxCnt={5} />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
            <BaseFrameModal
                title="Space DetailATTR"
                confirmButtonText={'Join'}
                contents={renderContents()}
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
