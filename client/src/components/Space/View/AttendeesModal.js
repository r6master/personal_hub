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

const AttendeesModal = props => {
    const { isOpen, space, onClose, sampleData } = props;
    const dispatch = useDispatch();
    const [isActivateSearch, setIsActivateSearch] = React.useState(false);
    const [keyword, setKeyword] = React.useState('');
    const currentUser = useSelector(state => state.current_user);

    React.useEffect(() => {
        if (Object.keys(space.users.attendees).length === 0) return;
        setKeyword('');

        let users = [];
        for (let key in space.users.attendees) {
            users.push({
                id: key,
                ...space.users.attendees[key],
            });
        }
        return () => {};
    }, [isOpen]);

    const handleClearKeyword = () => {
        setKeyword('');
    };

    const handleKeyPress = e => {
        if (keyword === '' || keyword === null) return;

        if (e.key === 'Enter') {
            
        }
    };

    const handleChange = event => {
        setKeyword(event.target.value);
    };

    const renderUsers = () => {
        if (
            !space ||
            !space.users ||
            !space.users.attendees ||
            Object.keys(space.users.attendees).length <= 0
        )
            return;

        let result = [];
        for (let key of Object.keys(space.users.attendees)) {
            let color = null;
            let status = null;

            if (key === currentUser.data.id) {
                if (
                    space.users.attendees[currentUser.data.id].status.networkSpace ===
                        'connected' ||
                    space.users.attendees[currentUser.data.id].status.networkWebrtc === 'connected'
                ) {
                    color = '#14B474;';
                } else {
                    color = '#FF3B3B';
                }

                if (
                    space.users.attendees[currentUser.data.id].status.networkSpace === 'connected'
                ) {
                    status = 'SpaceSocketConnected';
                } else {
                    status = 'SpaceSocketDisconnected';
                }

                if (
                    space.users.attendees[currentUser.data.id].status.networkWebrtc === 'connected'
                ) {
                    status += ' WebRTCConnected';
                } else {
                    status += ' WebRTCDisconnected';
                }
                result.push(
                    <div className="UserList">
                        <UserAvatar
                            user={{
                                first_name: space.users.attendees[key].info.firstName,
                                last_name: space.users.attendees[key].info.lastName,
                                profile_url: space.users.attendees[key].info.profileUrl,
                            }}
                            color={color}
                        />
                        <div className="InfoText">
                            <label className="Body1 Name">
                                {`${space.users.attendees[key].info.firstName} ${space.users.attendees[key].info.lastName}`}
                                <label className="Body1">{'(You)'}</label>
                            </label>
                            <label className="Caption1">{`${space.users.attendees[key].info.email}`}</label>
                        </div>
                    </div>,
                );
            } else {
                if (space.users.attendees[key].status.networkStream === 'connected') {
                    color = '#14B474;';
                    status = 'StreamConnected';
                } else {
                    color = '#FF3B3B';
                    status = 'StreamDisconnected';
                }

                result.push(
                    <div className="UserList">
                        <UserAvatar
                            user={{
                                first_name: space.users.attendees[key].info.firstName,
                                last_name: space.users.attendees[key].info.lastName,
                                profile_url: space.users.attendees[key].info.profileUrl,
                            }}
                            color={color}
                        />
                        <div className="InfoText">
                            <label className="Body1 Name">
                                {`${space.users.attendees[key].info.firstName} ${space.users.attendees[key].info.lastName}`}
                            </label>
                            <label className="Caption1">{status}</label>
                        </div>
                        <div className="LeftFrame">
                            <button
                                className="DropdownButtonText ReconnectButton"
                                onClick={() =>
                                    testDatachannelPing(
                                        sampleData,
                                        space.users.attendees[key].info.user_id,
                                    )
                                }
                            >
                                {space.users.attendees[key].status.networkStream ===
                                'connecting' ? (
                                    <InfiniteProgress size={20} />
                                ) : (
                                    'Ping'
                                )}
                            </button>
                            <button
                                className="DropdownButtonText ReconnectButton"
                                onClick={() =>
                                    reconnectWebrtc(
                                        dispatch,
                                        space.id,
                                        space.users.attendees[key].info.user_id,
                                    )
                                }
                            >
                                {space.users.attendees[key].status.networkStream ===
                                'connecting' ? (
                                    <InfiniteProgress size={20} />
                                ) : (
                                    'Reconnect'
                                )}
                            </button>
                        </div>
                    </div>,
                );
            }
        }

        return result;
    };

    const renderContents = (
        <div className="AttendeesModalFrame">
            <div
                className={
                    isActivateSearch || keyword.length > 0 ? 'FrameActivate SearchBox' : 'SearchBox'
                }
            >
                <SearchIcon size={24} color={'#B8BEC5'} />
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
            <div>{renderUsers()}</div>
        </div>
    );

    return (
        <BaseFrameModal
            title={'Attendee'}
            isOpen={isOpen}
            isRightClose={true}
            onClick={onClose}
            contents={renderContents}
            action={null}
            width={'705px'}
            height={'auto'}
        />
    );
};

export default AttendeesModal;
