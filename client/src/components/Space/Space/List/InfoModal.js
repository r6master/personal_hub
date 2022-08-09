import * as React from 'react';
import BaseFrameModal from './SpacesModalFrame';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import { useHistory } from 'react-router-dom';
import { getLocalTime } from '../../../../utils/getLocalTime';
import PrivateIcon from '../../../Common/Icon/Lock';
import PublicIcon from '../../../Common/Icon/Public';
import QRCode from 'qrcode.react';
import BaseFrame from '../../../Common/Modal/BaseFrame';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';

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
        <div className="SpaceInfo">
            <div className="Content">
                <label className=" Body2">{space.company_name} </label>
                <label className="SpaceTitle Title2">
                    {space.title}
                    <div className="PrivacyIcon">{checkSpacePrivacy(space.privacy_level)}</div>
                </label>
                <label className="SpaceCreateTime Body2">{`Create at ${
                    space.time_create && getLocalTime(space.time_create).daysAgo
                }`}</label>
                <label className="SpaceDescription Body2">{space.description}</label>
                <div className="SpaceAvatar">
                    <div className="SpaceItemInfo">
                        <label className="Title Body2">Owner</label>
                        <UserAvatar user={space.creator} size={40} />
                    </div>
                    <div className="SpaceItemInfo AttendeeFrame">
                        <label className="Title Body2">Attendee</label>
                        <div className="Attendee">{space.users && renderUsers()}</div>
                    </div>
                </div>
            </div>
            <div className="QR">
                {qr && (
                    <div className="QRButton">
                        <QRCode onClick={handleOpenQR} value={JSON.stringify(qr)} size={180} />
                    </div>
                )}
                <label className="MainDescription Body1">Join with QR Code</label>
                <label className="SubDescriotion Caption1">
                    Scan this with the Scanner app to join in instantly.
                </label>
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
