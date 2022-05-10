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
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import InfoCircleIcon from '../../Common/Icon/InfoCircle';
// import WarningCircleIcon from '../../Common/Icon/WarningCircle';

const InfoModal = props => {
    const { isOpen, onClose, currentUser, space, onLoad, onNotificationOpen } = props;
    const history = useHistory();
    const [qr, setQr] = React.useState(null);
    const [isQr, setIsQr] = React.useState(false);
    const [password, setPassword] = React.useState('');

    const qrURL = `${window.location.href.split('space')[0]}space/view/address=${
        space.address
    }&user_id=${currentUser}`;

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
        const request = await axios.get(`/api/space_qr?id=${id}`, authorizeRequest());
        const { is_success, result } = request.data;
        if (is_success) {
            setQr(result + '&module_name=zinnoHUB');
        }
        return is_success;
    };

    const handleClick = () => {
        onLoad();
        setTimeout(async function () {
            const request = await axios.put(
                '/api/space_join',
                { address: space.address, password },
                authorizeRequest(),
            );
            const { is_success, space_id, message } = request.data;

            if (is_success) {
                history.push({
                    pathname: `/space/view/address=${space.address}`,
                    state: { space_id },
                });
            } else {
                onLoad();
                onNotificationOpen('wrong password', 'error');
                console.log('비밀번호가 일치하지 않습니다');
            }
        }, 1000);
    };

    const handleOpenQR = () => {
        setIsQr(true);
    };

    const handleCloseQR = () => {
        setIsQr(false);
    };

    const handlePassword = e => {
        setPassword(e.target.value);
    };

    const renderingAvatar = () => {
        if (!space.users) return;

        try {
            const result = [];
            for (let i = 0; i < space.users.length; i++) {
                let tempAvatar = null;

                if (i === 4) {
                    tempAvatar = (
                        <Avatar
                            alt={'more'}
                            sx={{
                                width: '32px',
                                height: '32px',
                                fontSize: '12px',
                                bgcolor: '#9DBDCC',
                            }}
                        >
                            ...
                        </Avatar>
                    );
                    tempAvatar = <div className="Avatar">{tempAvatar}</div>;

                    result.push(tempAvatar);
                    break;
                }

                if (space.users[i].profile_url === null) {
                    tempAvatar = (
                        <Avatar
                            alt={space.users[i].first_name[0] + space.users[i].last_name[0]}
                            sx={{
                                width: '32px',
                                height: '32px',
                                fontSize: '12px',
                                bgcolor: space.users[i].profile_color,
                            }}
                        >
                            {space.users[i].first_name[0].toUpperCase()}
                            {space.users[i].last_name[0].toUpperCase()}
                        </Avatar>
                    );
                } else {
                    tempAvatar = (
                        <Avatar
                            alt={space.users[i].first_name[0] + space.users[i].last_name[0]}
                            src={space.users[i].profile_url}
                            sx={{
                                width: '32px',
                                height: '32px',
                            }}
                        />
                    );
                }

                if (space.users[i].has_control) {
                    tempAvatar = (
                        <MasterBadge
                            positionVertical="bottom"
                            positionHorizontal="right"
                            component={tempAvatar}
                        />
                    );
                }

                tempAvatar = (
                    <div className="Avatar" key={space.users[i].user_id}>
                        {tempAvatar}
                    </div>
                );

                result.push(tempAvatar);
            }
            return result;
        } catch (e) {}
    };

    const renderContents = (
        <div className="SpaceInfo">
            <div className="Content">
                <div className="LeftContent">
                    <label id="title" className="H6">
                        {space.title}
                    </label>
                    <div id="description" className="Body14">
                        {space.description}
                    </div>
                    <div id="ParticipantContent">
                        <label className="Body14">Participant:</label>
                        <div id="IconContent">
                            {space.is_public ? (
                                <AvatarGroup max={4}>{renderingAvatar()}</AvatarGroup>
                            ) : (
                                <div id="LockIcon">
                                    <LockRoundIcon
                                        bgColor={ColorTypes.WHITE}
                                        color={ColorTypes.DARKGRAY}
                                        size={50}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div
                    className={
                        space.has_password ? 'RightContent RightContentWithPW' : 'RightContent'
                    }
                >
                    <label className="Body14">
                        Creator:{`${space.first_name} ${space.last_name}`}
                    </label>
                    <label className="Body14">
                        Create Date:{getLocalTime(space.time_create).fullDate}
                    </label>

                    <div className="SpaceCodeContainer">
                        <label className="Body14">Space Code</label>

                        <div className="SpaceCode">
                            <CopyToClipboard text={`${qr}`}>
                                <button className="CopyButton">
                                    {`${qrURL.slice(0, 90)} ...`}
                                </button>
                            </CopyToClipboard>
                            {qr && (
                                <div className="QRButton">
                                    <QRCode
                                        onClick={handleOpenQR}
                                        value={JSON.stringify(qr)}
                                        size={58}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                    {space.has_password && (
                        <>
                            <div className="PasswordLayout">
                                <div className="PasswordLabel">
                                    <label>Enter P/W</label>
                                </div>
                            </div>

                            <div className="CreatePassword">
                                <input type="password" onChange={handlePassword}></input>
                            </div>
                        </>
                    )}
                </div>
            </div>
            <div className="JoinLayout">
                <button id="JoinButton" onClick={handleClick}>
                    <label>Join</label>
                </button>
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
                onClick={onClose}
                width="690px"
                height="462px"
            />
            <BaseFrame
                icon={<InfoCircleIcon color={ColorTypes.MAINBLUE} size={34} />}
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
            {/* <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            /> */}
        </>
    );
};

export default InfoModal;
