import * as React from 'react';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrame from '../../Common/Modal/BaseFrame';
import { Avatar, AvatarGroup } from '@mui/material';
import LockRoundIcon from '../../Common/Icon/LockRound';
import { useHistory } from 'react-router-dom';
import { getLocalTime } from '../../../utils/getLocalTime';
import MasterBadge from '../../Common/ETC/MasterBadge';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import QRCode from 'qrcode.react';
import BaseFrame from '../../../Common/Modal/BaseFrame';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import InfoCircleIcon from '../../Common/Icon/InfoCircle';
import UserAvatar from '../../Common/ETC/UserAvatar';

const InfoModal = props => {
    const { isOpen, onClose, space, onLoad } = props;
    const history = useHistory();
    const [qr, setQr] = React.useState(null);
    const [isQr, setIsQr] = React.useState(false);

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

    const handleOpenQR = () => {
        setIsQr(true);
    };

    const handleCloseQR = () => {
        setIsQr(false);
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

    const renderContents = (
        <div className="SpaceInfoModal">
            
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
                width="36.25rem"
                action={null}
                isDisabled={false}
            />
            <BaseFrame
                icon={null}
                isClose={true}
                title="QR Space Join"
                contents={
                    qr ? (
                        <div className="QRModal">
                            <QRCode onClick={handleOpenQR} value={JSON.stringify(qr)} size={300} />
                        </div>
                    ) : null
                }
                isOpen={isQr}
                onClick={handleCloseQR}
                width="400px"
                height="500px"
            />
        </>
    );
};

export default InfoModal;
