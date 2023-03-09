import * as React from 'react';
import BaseFrameModal from './SpaceModalFrame';
import '../Style/Spaces.css';
import { useSelector, useDispatch } from 'react-redux';
import SearchIcon from '../../Common/Icon/Search';
import InfoCircleIcon from '../../Common/Icon/InfoCircle';
import SearchClearButton from '../../Common/Button/SearchClear';
import UserAvatar from '../../Common/ETC/UserAvatar';
import InfiniteProgress from '../../Common/ETC/InfiniteProgress';
import { reconnectWebrtc, testDatachannelPing } from '../webrtcSocket';
import InviteUser from '../../Common/Icon/InviteUser';
import UserInviteModal from './UserInviteModal';
// import ArrowLeft from '../../Common/Button/ArrowLeft';
// import Cross from '../../Common/Button/Cross';

const AttendeesModal = props => {
    const { isOpen, space, onClose, sampleData } = props;
    const dispatch = useDispatch();
    const [isActivateSearch, setIsActivateSearch] = React.useState(false);
    const [keyword, setKeyword] = React.useState('');
    const [users, setUsers] = React.useState([]);
    const [isInviteModalOpen, setIsInviteModalOpen] = React.useState(false);
    const webRTCUsers = useSelector(state => state.spaces.webRTCUsers);
    const currentUser = useSelector(state => state.current_user);

    React.useEffect(() => {
        setKeyword('');
        setUsers(space.users);
        return () => {};
    }, [isOpen]);

    React.useEffect(() => {
        setUsers(space.users);
    }, [space.users]);

    const handleClearKeyword = () => {
        setKeyword('');
        setUsers(space.users);
    };

    const handleKeyPress = e => {
        if (keyword === '' || keyword === null) return;

        if (e.key === 'Enter') {
            setUsers(
                space.users.filter(element => {
                    if (
                        element.first_name.includes(keyword) ||
                        element.last_name.includes(keyword) ||
                        element.email.includes(keyword)
                    )
                        return element;
                }),
            );
        }
    };

    const handleChange = event => {
        setKeyword(event.target.value);
    };

    const renderUsers = () => {
        if (!users) return;

        let cUser = users.find(element => element.user_id === currentUser.data.id);
        let ncUser = users.filter(element => element.user_id !== currentUser.data.id);
        let result = [];

        if (cUser) {
            result.push(
                <div className="UserList ModalRow">
                    <UserAvatar user={cUser} size={50} />
                    <div className="InfoText">
                        <label className="Body1 Name">
                            {`${cUser.first_name} ${cUser.last_name}`}
                            <label className="Body1">{'(You)'}</label>
                        </label>
                        <label className="Caption1">{`${cUser.email}`}</label>
                    </div>
                </div>,
            );
        }

        for (let i = 0; i < ncUser.length; i++) {
            //set color for webrtc status
            /*
                GREEN : success with STUN
                BLUE : success with TURN
                RED : failed peer connection
                ORANGE : failed data channel
                NONE : not possible to establish webRTC, probably user authorization issue
                */

            //get user info
            let webRtcStatus = webRTCUsers.find(element => element.user_id === ncUser[i].user_id);

            let color = null;
            let status = 'Disconnected';

            if (webRtcStatus) {
                if (webRtcStatus.isPeerConnection && webRtcStatus.isDataChannel) {
                    if (webRtcStatus.isUsingTurn) {
                        color = '#3498DB';
                        status = 'Connected';
                    } else {
                        color = '#14B474;';
                        status = 'Connected';
                    }
                } else if (!webRtcStatus.isPeerConnection) {
                    color = '#FF3B3B';
                } else if (webRtcStatus.isPeerConnection && !webRtcStatus.isDataChannel) {
                    color = '#FFBB00';
                }
            }

            result.push(
                <div className="UserList ModalRow">
                    <UserAvatar user={ncUser[i]} color={color} size={50} />
                    <div className="InfoText">
                        <label className="Body1 Name">
                            {`${ncUser[i].first_name} ${ncUser[i].last_name}`}
                        </label>
                        <label className="Caption1">
                            {webRtcStatus && webRtcStatus.isConnecting ? 'Connecting' : status}
                        </label>
                    </div>
                    <div className="LeftFrame">
                        <button
                            className="DropdownButtonText ReconnectButton"
                            onClick={() => testDatachannelPing(sampleData, ncUser[i].user_id)}
                        >
                            {webRtcStatus && webRtcStatus.isConnecting ? (
                                <InfiniteProgress size={20} />
                            ) : (
                                'Ping'
                            )}
                        </button>
                        <button
                            className="DropdownButtonText ReconnectButton"
                            onClick={() => reconnectWebrtc(dispatch, space.id, ncUser[i].user_id)}
                        >
                            {webRtcStatus && webRtcStatus.isConnecting ? (
                                <InfiniteProgress size={20} />
                            ) : (
                                'Reconnect'
                            )}
                        </button>
                    </div>
                </div>,
            );
        }

        return result;
    };

    const handleInviteUserButton = () => {
        setIsInviteModalOpen(true);
        setKeyword('');
    };

    const renderContents = (
        <div className="AttendeesModalFrame">
            <div
                className={
                    isActivateSearch || keyword.length > 0 ? 'FrameActivate SearchBox' : 'SearchBox'
                }
            >
                <SearchIcon size={24} color={'#7F7F7F'} />
                <input
                    onKeyPress={handleKeyPress}
                    onChange={handleChange}
                    value={keyword}
                    placeholder="Search"
                    onFocus={() => {
                        setIsActivateSearch(true);
                    }}
                    onBlur={() => {
                        setIsActivateSearch(false);
                    }}
                ></input>
                {keyword.length > 0 && <SearchClearButton onClick={handleClearKeyword} />}
            </div>
            <div className="InformationBox">
                <InfoCircleIcon size={24} color="#3E7BFA" />
                <label className="Caption1">
                    If the connection is bad, press the button on the right to reconnect.
                </label>
            </div>
            <div className="ModalRow InviteUserButton" onClick={handleInviteUserButton}>
                <InviteUser />
                <span className="ButtonText4">Invite user</span>
            </div>
            <div>{renderUsers()}</div>
        </div>
    );

    const handleInviteModalClose = () => {
        setIsInviteModalOpen(false);
    };

    const renderInviteModal = () => {
        if (isInviteModalOpen) {
            return (
                <UserInviteModal onClose={onClose} onInviteModalClose={handleInviteModalClose} />
            );
        }
    };

    return (
        <>
            <BaseFrameModal
                title={'Attendee'}
                isOpen={isOpen}
                isRightClose={true}
                isHeader={isInviteModalOpen ? false : true}
                onClick={onClose}
                contents={isInviteModalOpen ? renderInviteModal() : renderContents}
                action={null}
                width={'705px'}
                height={'auto'}
            />
        </>
    );
};

export default AttendeesModal;
