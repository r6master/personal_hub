import * as React from 'react';
import * as ColorTypes from '../../../Common/Style/ColorType';
import BaseFrame from '../../../Common/Modal/BaseFrame';
import { Avatar, AvatarGroup } from '@mui/material';
import LockRoundIcon from '../../../Common/Icon/LockRound';
import { useHistory } from 'react-router-dom';
import { getLocalTime } from '../../../../utils/getLocalTime';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import QRCode from 'qrcode.react';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import InfoCircleIcon from '../../../Common/Icon/InfoCircle';
import UserAvatar from '../../../Common/ETC/UserAvatar';

const InfoModal = props => {
    const { isOpen, onClose, currentUser, space, onLoad, onNotificationOpen } = props;
    const history = useHistory();
    const [qr, setQr] = React.useState(null);
    const [isQr, setIsQr] = React.useState(false);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    React.useEffect(() => {
        if (space.id) {
            fetchQR(space.id);
        }
        return () => {
            setQr(null);
            setIsQr(false);
        };
    }, [space.id]);

    const fetchQR = async id => {
        const request = await axios.get(`/api/space_qr?id=${id}`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            setQr(result + '&module_name=zinnoHUB');
        }
        return is_success;
    };

    const handleClick = () => {
        onLoad();
        history.push({
            pathname: `/space/view`,
            search: `?space_id=${space.id}`,
        });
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
        onLoad();
        history.push({
            pathname: `/space/view`,
            search: `?space_id=${space.id}`,
        });
    };

    const handleCloseQR = () => {
        setIsQr(!isQr);
    };

    const renderContents = (
        <div className="SpaceInfo">
            <div className="Content">
                <div className="LeftContent">
                    <label id="title" className="Title3">
                        {space.title}
                    </label>
                    <div id="description" className="DropdownButtonText">
                        {space.description}
                    </div>
                    <div className="Attendee">
                        <label className="Title Body2">Attendee</label>
                        <div className="Avatars">{space.users && renderUsers()}</div>
                    </div>
                </div>

                <div className="QRFrame">
                    <div className="Description">
                        <label className="Body2">QR Code</label>
                        <label className="Caption1">Scan this and Join in instantly</label>
                    </div>
                    <button onClick={handleCloseQR}>
                        <ScanIcon size={38} />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <>
            <BaseFrame
                icon={<InfoCircleIcon color={ColorTypes.MAINBLUE} size={34} />}
                title="Space Info"
                contents={renderContents}
                isOpen={isOpen}
                isClose={true}
                onClick={onClose}
                width="690px"
                height="462px"
            />

            <QRModal isOpen={isQr} qr={JSON.stringify(qr)} onClick={handleCloseQR} />
        </>
    );
};

export default InfoModal;
