import * as React from 'react';
import BaseFrameModal from './SpacesModalFrame';
import UserAvatar from '../../Common/ETC/UserAvatar';
import { useHistory } from 'react-router-dom';
import { getLocalTime } from '../../../utils/getLocalTime';
import PrivateIcon from '../../Common/Icon/Lock';
import PublicIcon from '../../Common/Icon/Public';
import { useDispatch } from 'react-redux';
import {
    resetSpaceUsers,
} from '../../../actions';

const InfoModal = props => {
    const { isOpen, onClose, space, onLoad } = props;
    const history = useHistory();
    const dispatch = useDispatch();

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

    const renderUsers = () => {
        let result = [];
        for (let i = 0; i < space.users.length; i++) {
            if (i === 3) {
                result.push(
                    <div
                        style={{
                            left: i === 0 ? 0 : i * 40 + i * -10,
                        }}
                    >
                        <div className="CountAvatar">
                            <label className="Text">+{space.users.length - 3}</label>
                        </div>
                        <UserAvatar user={space.users[i]} />
                    </div>,
                );
                return result;
            }

            result.push(
                <div
                    style={{
                        left: i === 0 ? 0 : i * 40 + i * -10,
                    }}
                >
                    <UserAvatar user={space.users[i]} />
                </div>,
            );
        }
        return result;
    };

    const handleClick = () => {
        dispatch(resetSpaceUsers());
        onLoad();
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
                    <span className="TextClip">{space.title}
                        {checkSpacePrivacy(space.privacy_level)}
                    </span>
                    
                </div>
                <label className="Body2 TextClip">{`Created at ${
                    space.time_created && getLocalTime(space.time_created).daysAgo
                }`}</label>
                {space.description &&
                    <label className="Body2 SpaceDescription TextClip">{space.description}</label>
                }
            </div>
            <div className="Users">
                <div className="Owner">
                    <label className="Title Body2">Owner</label>
                    <UserAvatar user={space.creator} size={40} />
                </div>
                <div className="Attendee">
                    <label className="Title Body2">Attendee</label>
                    <div className="Avatars">{space.users && renderUsers()}</div>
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
                isOpen={isOpen}
                isClose={true}
                onClick={onClose}
                onConfirm={handleClick}
                width="36.25rem"
                action={null}
                isDisabled={false}
            />
        </>
    );
};

export default InfoModal;
