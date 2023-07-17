import * as React from 'react';
import BaseFrameModal from './SpaceModalFrame';
import '../Style/Spaces.css';
import { useSelector, useDispatch } from 'react-redux';
import SearchIcon from '../../Common/Icon/Search';
import InfoCircleIcon from '../../Common/Icon/InfoCircle';
import SearchClearButton from '../../Common/Button/SearchClear';
import UserAvatar from '../../Common/ETC/UserAvatar';
import InfiniteProgress from '../../Common/ETC/InfiniteProgress';
import InviteUser from '../../Common/Icon/InviteUser';
import UserInviteModal from './UserInviteModal';
// import ArrowLeft from '../../Common/Button/ArrowLeft';
// import Cross from '../../Common/Button/Cross';

const AttendeesModal = props => {
    const { isOpen, space, onClose, sampleData, setNotificationStatus } = props;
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

        const currentUserID = currentUser.data.id;
        if (!currentUserID || space.attendees[currentUserID] === undefined) return;
        const { first_name, last_name } = space.attendees[currentUserID].info;
        const userName = `${first_name} ${last_name}`;
        if ((keyword === '' || keyword === null) || userName.toLowerCase().includes(keyword)) {
            result.push(
                <div className="UserList ModalRow" key={currentUserID}>
                    <UserAvatar
                        size={50}
                        user={{
                            first_name: space.attendees[currentUserID].info.first_name,
                            last_name: space.attendees[currentUserID].info.last_name,
                            profile_url: space.attendees[currentUserID].info.profile_url,
                        }}
                        />
                    <div className="InfoText">
                        <label className="Body_16pt Name">
                            {`${space.attendees[currentUserID].info.first_name} ${space.attendees[currentUserID].info.last_name}`}
                            <label className="Body_16pt">{'(You)'}</label>
                        </label>
                        <label className="Stylized_Caption1 Email">{`${space.attendees[currentUserID].info.email}`}</label>
                    </div>
                </div>,
            );
        }
        
        for (let key of Object.keys(participantList)) {
            if (key === currentUser.data.id) continue;
            else {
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
                        />
                        <div className="InfoText">
                            <label className="Body_16pt Name">
                                {`${space.attendees[key].info.first_name} ${space.attendees[key].info.last_name}`}
                            </label>
                            <label className="Stylized_Caption1">{`${space.attendees[key].info.email}`}</label>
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
                <SearchIcon size={24} color={'#8F90A6'} />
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
            <div className="InviteUserContainer">
                <div className="ModalRow InviteUserButton" onClick={handleInviteUserButton}>
                    <InviteUser />
                    <span className="Label_L4">Invite User</span>
                </div>
                <div className="UserListBox">
                    {renderUsers()}
                </div>
            </div>
        </div>
    );

    const handleInviteModalClose = () => {
        setIsInviteModalOpen(false);
    };

    const renderInviteModal = () => {
        if (!isInviteModalOpen) return;

        return <UserInviteModal onClose={onClose} onInviteModalClose={handleInviteModalClose} setNotificationStatus={setNotificationStatus} />;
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
                width={'721px'}
                height={'auto'}
            />
        </>
    );
};

export default AttendeesModal;
