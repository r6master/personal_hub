import * as React from 'react';
import BaseFrame from '../../../Common/Modal/BaseFrame';
import { Avatar, colors, Stack } from '@mui/material';
import axios from 'axios';
import { authorizeRequest } from '../../../../utils/token';
import Notification from '../../../Common/ETC/Notification';
import MasterBadge from '../../../Common/ETC/MasterBadge';
import BaseFrameButton from '../../../Common/Button/BaseFrame';
import CrossCircleButton from '../../../Common/Button/CrossCircle';
import * as ColorTypes from '../../../Common/Style/ColorType';

const InviteMember = props => {
    const { isOpen, users, companyID, onClose } = props;
    const [isInviteUser, setIsInviteUser] = React.useState(true);
    const [searchText, setSearchText] = React.useState('');
    const [userList, setUserList] = React.useState([]);

    React.useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    const fetchUserList = async (companyID, email) => {
        console.log(companyID);
        console.log(email);
        if (email && email.length >= 2) {
            if (/\S+@\S+\.\S+/.test(email)) {
                const request = await axios.get(
                    `/api/assign_user_domain_user?email=` + email,
                    authorizeRequest(),
                );
                const { is_success, users } = request.data;
                if (is_success) {
                    setUserList(users);
                }
            } else {
                const request = await axios.get(
                    `/api/assign_user_company_users?company_id=${companyID}&email=` + email,
                    authorizeRequest(),
                );
                const { is_success, users } = request.data;
                if (is_success) {
                    setUserList(users);
                }
            }
        }
        
    };

    const handleChangeText = event => {
        setSearchText(event.target.value);
    };

    const handleTextClearClick = event => {
        setSearchText('');
    };

    const handleTextClick = event => {
        fetchUserList(companyID,searchText);
        setSearchText('');
    };

    const renderingAvatar = (user) => {
        let tempAvatar = null;
            if (user.profile_url === null) {
                tempAvatar = (
                    <Avatar
                        alt={user.first_name[0] + user.last_name[0]}
                        sx={{
                            width: '32px',
                            height: '32px',
                            bgcolor: user.profile_color,
                        }}
                    >
                        {user.first_name[0].toUpperCase()}
                        {user.last_name[0].toUpperCase()}
                    </Avatar>
                );
            }
            tempAvatar = (
                <Avatar
                    alt={user.first_name[0] + user.last_name[0]}
                    src={user.profile_url}
                    sx={{
                        width: '32px',
                        height: '32px',
                    }}
                />
            );

            return tempAvatar;
    };

    const renderingUser = () =>{
        const result = [];
        for (let i = 0; i < userList.length; i++) {
            let tempUser = null;
            result.push(renderingAvatar(userList[i]));
        }
        return result;
    }

    return (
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
                    <div className="UserListHeader">
                        <label>User Name</label>
                        <label>ID</label>
                    </div>
                    <div className="UserList">
                        {renderingUser()}
                    </div>
                </div>
                <div></div>
            </div>
            <div className="InviteFooter">
                <BaseFrameButton
                    onClick={handleTextClick}
                    icon={null}
                    isOutlined={false}
                    isLoading={false}
                    width="10.375rem"
                    height="2rem"
                    baseColor={searchText.length > 0 ? ColorTypes.MAINBLUE : ColorTypes.DARKGRAY}
                    fontColor={ColorTypes.WHITE}
                    title="Search"
                />
            </div>
        </div>
    );
};

export default InviteMember;
