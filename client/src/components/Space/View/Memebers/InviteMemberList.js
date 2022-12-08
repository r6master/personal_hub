import * as React from 'react';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import BaseFrameButton from '../../../Common/Button/BaseFrame';
import CrossCircleButton from '../../../Common/Button/CrossCircle';
import * as ColorTypes from '../../../Common/Style/ColorType';
import InviteMember from './InviteMember';
import AddInviteUser from './AddInviteUser';

const InviteMemberList = props => {
    const { isOpen, companyID, address, onClose, onOpenNotification, space_id } = props;
    const [searchText, setSearchText] = React.useState('');
    const [userList, setUserList] = React.useState([]);
    const [inviteUser, setInviteUser] = React.useState([]);
    const [isSaving, setIsSaving] = React.useState(false);

    React.useEffect(() => {
        if (!isOpen) {
            setUserList([]);
            setInviteUser([]);
            setSearchText('');
        }
    }, [isOpen]);

    const fetchUserList = async (companyID, email) => {
        try {
            if (/\S+@\S+\.\S+/.test(email)) {
                const request = await axios.get(
                    `/api/assign_user_domain_user?email=` + email,
                    await checkTokenExpire(),
                );
                const { is_success, users } = request.data;
                if (is_success) {
                    setUserList(users);
                }
            } else {
                const request = await axios.get(
                    // `/api/assign_user_company_users?company_id=${companyID}&email=` + email,
                    `/api/assign_user_company_users?company_id=${companyID}&email=` + email,
                    await checkTokenExpire(),
                );
                const { is_success, users } = request.data;
                if (is_success) {
                    setUserList(users);
                }
            }
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development'){
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const handleChangeText = event => {
        setSearchText(event.target.value);
    };

    const handleTextClearClick = event => {
        setSearchText('');
    };

    const handleClick = async () => {
        try {
            setIsSaving(true);
            if (inviteUser.length > 0) {
                const request = await axios.put(
                    '/api/space_invite_user',
                    {
                        users: inviteUser,
                        space_id: space_id,
                        address: address,
                        password: null,
                    },
                    await checkTokenExpire(),
                );
                const { is_success } = request.data;
                if (is_success) {
                    onOpenNotification('Invitation email has been sent', 'success');
                }
                onClose();
            } else {
                fetchUserList(companyID, searchText);
                setSearchText('');
            }
            setIsSaving(false);
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development'){
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const handleTextKeyPress = e => {
        if (searchText === '' || searchText === null) return;

        if (e.key === 'Enter') {
            fetchUserList(companyID, searchText);
            setSearchText('');
        }
    };

    const handleInviteUserClick = user => {
        if (inviteUser.find(element => element.id === user.id)) return;

        let result = inviteUser;
        result.push(user);
        setInviteUser([...result]);
    };

    const handleRemoveInviteUserClick = user => {
        let result = inviteUser.filter(element => element.id !== user.id);
        setInviteUser([...result]);
    };

    const renderingUser = () => {
        const result = [];
        for (let i = 0; i < userList.length; i++) {
            result.push(
                <InviteMember
                    onClick={handleInviteUserClick}
                    key={userList[i].id}
                    user={userList[i]}
                />,
            );
        }
        return result;
    };

    return (
        <>
            <div className="InviteLayout">
                <div className="InviteContents">
                    <div
                        className={
                            searchText.length > 0
                                ? 'InviteSearchActivateContainer'
                                : 'InviteSearchContainer'
                        }
                    >
                        <input
                            placeholder="User Name or ID"
                            value={searchText}
                            onChange={handleChangeText}
                            onKeyPress={handleTextKeyPress}
                        ></input>
                        {searchText.length > 0 && (
                            <CrossCircleButton
                                size={24}
                                color={ColorTypes.SEARCH_CROSS_GRAY}
                                onClick={handleTextClearClick}
                            />
                        )}
                    </div>
                    <div className="UserListContainer">
                        {userList.length > 0 && (
                            <>
                                <div className="UserListHeader">
                                    <label className="UserName">User Name</label>
                                    <label className="Email">ID</label>
                                </div>
                                <div
                                    className={
                                        inviteUser.length > 0 ? 'UserListActive' : 'UserList'
                                    }
                                >
                                    {renderingUser()}
                                </div>
                            </>
                        )}
                    </div>
                    {inviteUser.length > 0 && (
                        <div className="InviteUserListContainer">
                            {inviteUser.map(element => (
                                <AddInviteUser
                                    key={element.id}
                                    user={element}
                                    isCompany={element.company_id === companyID ? true : false}
                                    onClick={handleRemoveInviteUserClick}
                                />
                            ))}
                        </div>
                    )}
                </div>
                <div className="InviteFooter">
                    <BaseFrameButton
                        onClick={handleClick}
                        icon={null}
                        isOutlined={false}
                        isLoading={isSaving}
                        // loadingPosition="start"
                        width="10.375rem"
                        height="2rem"
                        baseColor={
                            searchText.length > 0 || inviteUser.length > 0
                                ? ColorTypes.MAINBLUE
                                : ColorTypes.DARKGRAY
                        }
                        fontColor={ColorTypes.WHITE}
                        title={inviteUser.length > 0 ? 'Invite' : 'Search'}
                    />
                </div>
            </div>
        </>
    );
};

export default InviteMemberList;
