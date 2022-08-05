import * as React from 'react';
import BaseFrameModal from './SpacesModalFrame';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import { useHistory } from 'react-router-dom';
import { getLocalTime } from '../../../../utils/getLocalTime';
import { Avatar } from '@mui/material';
import MasterBadge from '../../../Common/ETC/MasterBadge';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import QRCode from 'qrcode.react';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import InfoCircleIcon from '../../../Common/Icon/InfoCircle';

const InfoModal = props => {
    const { isOpen, onClose, space, onLoad } = props;
    const history = useHistory();
    const [qr, setQr] = React.useState(null);
    const [isQr, setIsQr] = React.useState(false);
    const [password, setPassword] = React.useState('');
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    const qrURL = `${window.location.href.split('space')[0]}space/view?space_id=${space.id}`;

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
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
                            <label className='Text'>+{space.users.length - 3}</label>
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
        onLoad();
        history.push({
            pathname: `/space/view`,
            search: `?space_id=${space.id}`,
        });
    };

    const renderContents = (
        <div className="SpaceInfo">
            <label className="Body2">{space.company_name}</label>
            <label className="Title2">{space.title}</label>
            <label className="SpaceDescription Body2">{space.description}</label>
            <div className="SpaceMoreInfo">
                <div className="SpaceItemInfo">
                    <label className="Title Body2">Owner</label>
                    <UserAvatar user={space.creator} size={40} />
                </div>
                <div className="SpaceItemInfo">
                    <label className="Title Body2">Attendee</label>
                    <div className="SpaceAttendee">{space.users && renderUsers()}</div>
                </div>
                <label className="SpaceCreateTime Body2">{`Create at ${
                    space.time_create && getLocalTime(space.time_create).daysAgo
                }`}</label>
            </div>
        </div>
    );

    return (
        <>
            <BaseFrameModal
                title="Space Info"
                confirmButtonText={'Join'}
                contents={renderContents}
                isOpen={isOpen}
                isClose={true}
                onClick={onClose}
                onConfirm={handleClick}
                width="43.125rem"
                action={null}
                isDisabled={false}
            />
        </>
    );
};

export default InfoModal;
