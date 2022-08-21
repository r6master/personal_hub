import * as React from 'react';
import BaseFrameModal from './SpacesModalFrame';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import { useHistory } from 'react-router-dom';
import { getLocalTime } from '../../../../utils/getLocalTime';
import PrivateIcon from '../../../Common/Icon/Lock';
import PublicIcon from '../../../Common/Icon/Public';
import ScanIcon from '../../../Common/Icon/Scan';
import QRModal from './QRModal';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';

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

    const handleCloseQR = () =>{
        setIsQr(!isQr);
    }

    const renderContents = (
        <div className="SpaceInfoModal">
            <label className="Body2">{space.company_name}</label>
            <label className="SpaceTitle Title2">
                {space.title}
                <div>{checkSpacePrivacy(space.privacy_level)}</div>
            </label>
            <label className="Body2">{`Create at ${
                space.time_created && getLocalTime(space.time_created).daysAgo
            }`}</label>
            <label className="Body2 SpaceDescription">{space.description}</label>
            <div className="SpaceMoreInfo">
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

                <div className="QRFrame">
                    <div className="Description">
                        <label className="Body2">QR Code</label>
                        <label className="Caption1">Scan this and Join in instantly</label>
                    </div>
                    <button
                        onClick={handleCloseQR}
                    >
                        <ScanIcon size={38} />
                    </button>
                </div>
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
                width="36.25rem"
                action={null}
                isDisabled={false}
            />

            <QRModal
                isOpen={isQr}
                qr={JSON.stringify(qr)}
                onClick={handleCloseQR}
            />
        </>
    );
};

export default InfoModal;
