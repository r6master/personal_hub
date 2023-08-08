import axios from 'axios';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { resetUsers, setUsers } from '../../../actions';
import { checkTokenExpire } from '../../../utils/auth';
import ArrowLeft from '../../Common/Button/ArrowLeft';
import Cross from '../../Common/Button/Cross';
import UserAvatar from '../../Common/ETC/UserAvatar';
import SearchIcon from '../../Common/Icon/Search';

function UserInviteModal(props) {
    const currentUser = useSelector(state => state.current_user.data);
    const spaceID = useSelector(state => state.space?.info.id);
    const { onClose, onInviteModalClose, setNotificationStatus } = props;
    const [isActivateSearch, setIsActivateSearch] = React.useState(false);
    const [searchedUserList, setSearchedUserList] = React.useState([]);
    const [inviteList, setInviteList] = React.useState([]);
    const [isInviteDisabled, setIsInviteDisabled] = React.useState(false);
    const [searchParam, setSearchParam] = React.useState({
        company_id: null,
        status: 'all',
        keyword: '',
        sort_key: 'first_name',
        sort_order: 'asc',
    });

    const initSearchParam = {
        company_id: null,
        status: 'all',
        keyword: null,
        sort_key: 'first_name',
        sort_order: 'asc',
    };

    React.useEffect(() => {
        if (currentUser.company_id) {
            setSearchParam({ ...searchParam, company_id: currentUser.company_id });
        }
    }, []);

    const dispatch = useDispatch();

    const handleModalClose = () => {
        onClose();
        onInviteModalClose();
    };

    const handleArrowBack = () => {
        setSearchParam(initSearchParam);
        setInviteList([]);
        onInviteModalClose();
    };
    const handleChange = event => {
        setSearchParam({ ...searchParam, keyword: event.target.value });
    };

    const handleKeyUp = async e => {
        if (e.key == 'Enter' || e.key == ' ') {
            const request = await axios.get(
                `/api/assign_user_domain_user?email=${e.target.value}&space_id=${spaceID}`,
                await checkTokenExpire(),
            );

            const { is_success, users } = request.data;
            if (is_success) {
                dispatch(resetUsers());
                dispatch(setUsers(users));
                setSearchedUserList(users);
            }
        }
    }

    const fetchUsers = async searchOption => {
        if (searchOption.keyword === '') return setSearchedUserList([]);

        // const request = await axios.get(
        //     `/api/company_user?company_id=${searchOption.company_id}&status=${
        //         searchOption.status.type
        //     }&keyword=${searchOption.keyword}&sort_key=${searchOption.sort_key}&sort_order=${
        //         searchOption.sort_order
        //     }&page=${0}&limit=${5}&space_id=${spaceID}`,
        //     await checkTokenExpire(),
        // );
        const request = await axios.get(
            `/api/assign_user_company_users?company_id=${currentUser.company_id}&email=${searchOption.keyword}&space_id=${spaceID}`,
            await checkTokenExpire(),
        );

        const { is_success, users } = request.data;
        if (is_success) {
            dispatch(resetUsers());
            dispatch(setUsers(users));
            setSearchedUserList(users);
        }
    };

    const handleUserSearch = async event => {
        let searchParamCopy = searchParam;
        searchParamCopy = { ...searchParamCopy, keyword: event.target.value };
        await fetchUsers(searchParamCopy);
    };

    const handleInvite = async () => {
        if (inviteList.length === 0) return;
        setIsInviteDisabled(true);
        const request = await axios.post(
            '/api/space_invite_user',
            {
                space_id: spaceID,
                users: inviteList,
            },
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            setNotificationStatus({ open: true, success: true, text: 'Space Invitation sent successfully' });
            handleModalClose();
        } else {
            setNotificationStatus({ open: true, success: false, text: 'Fail to send Space Invitation' });
        }
        setInviteList([]);
        setIsInviteDisabled(false);
    };

    const handleUserClick = user => {
        if (inviteList.find(invitingUser => invitingUser.id === user.id)) return;
        setInviteList([...inviteList, user]);
        setSearchedUserList([]);
        setSearchParam({ ...searchParam, keyword: '' });
    };

    const handleCancelInvite = userID => {
        setInviteList(prevList => {
            return prevList.filter(user => user.id !== userID);
        });
    };

    const renderInputPrefix = () => {
        return (
            <div className="InviteListBox">
                {inviteList.map(user => {
                    return (
                        <div className="InvitingUser" key={user.id}>
                            <span className="Stylized_Caption2">{`${user.first_name} ${user.last_name}`}</span>
                            <Cross size={10} color="#28293D" onClick={() => handleCancelInvite(user.id)} />
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderSearchedUser = user => {
        return (
            <div className="SearchedUser" key={user.id} onClick={() => handleUserClick(user)}>
                <div className="SearchedUserAvatar">
                    <UserAvatar
                        user={{
                            first_name: user.first_name,
                            last_name: user.last_name,
                            profile_url: user.profile_url,
                        }}
                        size={50}
                    />
                </div>
                <div className="SearchedUserDescription">
                    <span
                        className="Body1"
                        style={{ color: 'black' }}
                    >{`${user.first_name} ${user.last_name}`}</span>
                    <span className="Caption1">{user.email}</span>
                </div>
            </div>
        );
    };

    return (
        <div className="InviteModalFrame">
            <div className="InviteModalHeader">
                <ArrowLeft size="24" onClick={handleArrowBack} />
                <label className="ButtonText1">Invite user</label>
                <Cross size="24" onClick={handleModalClose} />
            </div>
            <div className="InviteModalContent">
                <div
                    className={
                        isActivateSearch
                            ? 'UserSearchInputBox ActiveUserSearch'
                            : 'UserSearchInputBox'
                    }
                >
                    {inviteList.length !== 0 ? (
                        renderInputPrefix()
                    ) : (
                        <SearchIcon size={24} color={'#7F7F7F'} />
                    )}
                    <input
                        className="UserSearchInput"
                        placeholder={inviteList.length === 0 ? 'Search' : ''}
                        value={searchParam.keyword}
                        onKeyUp={e => handleKeyUp(e)}
                        onChange={e => {
                            handleChange(e);
                            handleUserSearch(e);
                        }}
                        onFocus={() => {
                            setIsActivateSearch(true);
                        }}
                        onBlur={() => {
                            setIsActivateSearch(false);
                        }}
                    />
                    {searchedUserList.length !== 0 ? (
                        <div className="SearchedUserListBox">
                            {searchedUserList.map(user => {
                                return renderSearchedUser(user);
                            })}
                        </div>
                    ) : null}
                </div>
                {/* 임시 div */}
                <div className="SearchedUserListSpace"></div>
            </div>
            <div className="InviteModalAction">
                <button
                    className="SpaceModalButton ButtonText2"
                    disabled={inviteList.length === 0 || isInviteDisabled}
                    onClick={handleInvite}
                >
                    Invite
                </button>
            </div>
        </div>
    );
}

export default UserInviteModal;
