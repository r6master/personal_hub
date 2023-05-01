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
    const [participantList, setParticipantList] = React.useState({});

    const [isInviteModalOpen, setIsInviteModalOpen] = React.useState(false);
    const currentUser = useSelector(state => state.current_user);

    React.useEffect(() => {
        if (Object.keys(space.attendees).length === 0) return;
        setKeyword('');
        setParticipantList(space.attendees);
        let users = [];
        for (let key in space.attendees) {
            users.push({
                id: key,
                ...space.attendees[key],
            });
        }
        return () => {};
    }, [isOpen]);

    const handleClearKeyword = () => {
        setKeyword('');
    };

    const searchParticipant = () => {
        const participantsArray = Object.keys(space.attendees);
        let searchResultObj = {};

        participantsArray.filter(participantID => {
            const { first_name, last_name } = space.attendees[participantID].info;
            const userName = `${first_name} ${last_name}`;
            if (userName.toLowerCase().includes(keyword)) {
                searchResultObj = {
                    ...searchResultObj,
                    [participantID]: participantID,
                };
            }
        });
        setParticipantList(searchResultObj);
    };

    const handleKeyDown = e => {
        if (e.key === 'Enter') {
            if (keyword === '' || keyword === null) {
                return setParticipantList(space.attendees);
            }

            searchParticipant();
        }
    };

    const handleChange = event => {
        setKeyword(event.target.value);
    };

    const renderUsers = () => {
        if (!space || !space.attendees || Object.keys(space.attendees).length <= 0) return;

        let result = [];
        for (let key of Object.keys(participantList)) {
            let color = null;
            let status = null;

            if (key === currentUser.data.id) {
                // if (
                //     space.attendees[currentUser.data.id].status &&
                //     (space.attendees[currentUser.data.id].status.networkSpace === 'connected' ||
                //         space.attendees[currentUser.data.id].status.networkWebrtc === 'connected')
                // ) {
                //     color = '#14B474;';
                // } else {
                //     color = '#FF3B3B';
                // }

                // if (
                //     space.attendees[currentUser.data.id].status &&
                //     space.attendees[currentUser.data.id].status.networkSpace === 'connected'
                // ) {
                //     status = 'SpaceSocketConnected';
                // } else {
                //     status = 'SpaceSocketDisconnected';
                // }

                // if (
                //     space.attendees[currentUser.data.id].status &&
                //     space.attendees[currentUser.data.id].status.networkWebrtc === 'connected'
                // ) {
                //     status += ' WebRTCConnected';
                // } else {
                //     status += ' WebRTCDisconnected';
                // }

                if (space.attendees[key] === undefined) return;
                result.push(
                    <div className="UserList ModalRow">
                        <UserAvatar
                            size={50}
                            user={{
                                first_name: space.attendees[key].info.first_name,
                                last_name: space.attendees[key].info.last_name,
                                profile_url: space.attendees[key].info.profile_url,
                            }}
                            color={color}
                        />
                        <div className="InfoText">
                            <label className="Body1 Name">
                                {`${space.attendees[key].info.first_name} ${space.attendees[key].info.last_name}`}
                                <label className="Body1">{'(You)'}</label>
                            </label>
                            <label className="Caption1">{`${space.attendees[key].info.email}`}</label>
                        </div>
                    </div>,
                );
            } else {
                if (space.attendees[key] === undefined) return;
                // if (space.attendees[currentUser.data.id].status && space.attendees[key]?.status.networkStream === 'connected') {
                //     color = '#14B474;';
                //     status = 'StreamConnected';
                // } else {
                //     color = '#FF3B3B';
                //     status = 'StreamDisconnected';
                // }

                result.push(
                    <div className="UserList ModalRow">
                        <UserAvatar
                            size={50}
                            user={{
                                first_name: space.attendees[key].info.first_name,
                                last_name: space.attendees[key].info.last_name,
                                profile_url: space.attendees[key].info.profile_url,
                            }}
                            color={color}
                        />
                        <div className="InfoText">
                            <label className="Body1 Name">
                                {`${space.attendees[key].info.first_name} ${space.attendees[key].info.last_name}`}
                            </label>
                            <label className="Caption1">{status}</label>
                        </div>
                        {/* <div className="LeftFrame">
                            <button
                                className="DropdownButtonText ReconnectButton"
                                onClick={() => testDatachannelPing(sampleData, key)}
                            >
                                {space.attendees[key].status.networkStream === 'connecting' ? (
                                    <InfiniteProgress size={20} />
                                ) : (
                                    'Ping'
                                )}
                            </button>
                            <button
                                className="DropdownButtonText ReconnectButton"
                                onClick={() => reconnectWebrtc(dispatch, space.info.id, key)}
                            >
                                {space.attendees[key].status.networkStream === 'connecting' ? (
                                    <InfiniteProgress size={20} />
                                ) : (
                                    'Reconnect'
                                )}
                            </button>
                        </div> */}
                    </div>,
                );
            }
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
                    onKeyDown={handleKeyDown}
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
        if (!isInviteModalOpen) return;

        return <UserInviteModal onClose={onClose} onInviteModalClose={handleInviteModalClose} />;
    };

    return (
        <>
            <BaseFrameModal
                title={'Participants'}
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
