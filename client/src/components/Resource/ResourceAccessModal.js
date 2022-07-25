import React, { useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, MenuItem } from '@mui/material';
import { setUsers } from '../../actions';
import { checkTokenExpire, fetchToken } from '../../utils/auth';
import HorizontalMenu from '../Common/Button/HorizontalMenu';
import Notification from '../Common/ETC/Notification';
import UserAvatar from '../Common/ETC/UserAvatar';
import SearchFrameModal from '../Common/Modal/SearchFrame';
import UserPlus from '../Common/Icon/UserPlus';
import './Style/Resource.css'

const ResourceAccessModal = props => {
    const { isOpen, onClick, onClose } = props;

    const dispatch = useDispatch();
    const resourceData = useSelector(state => state.resources.resource);
    const resourceGroup = useSelector(state => state.resource_group.data);
    const accessList = useSelector(state => state.users.users);

    const [searchList, setSearchList] = useState([]);
    const [keyword, setKeyword] = useState('');
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    const [anchorEl, setAnchorEl] = useState(null);
    const [userID, setUserID] = useState('');
    const openOption = Boolean(anchorEl);

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleKeywordChange = value => {
        setKeyword(value);
    };

    const fetchContentAccess = async (contentType, contentID) => {
        const request = await axios.get(
            `/api/contents_additional_access?type=${contentType}&content_id=${contentID}`,
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setUsers(result.users));
        }
    };

    const grantAccess = async user_id => {
        // Check if user is already on the list
        const isExist = accessList?.find(user => user.id === user_id);
        if (isExist) {
            setNotification({
                open: true,
                message: 'This user already has access',
                type: 'warning',
            });
            return;
        }

        const request = await axios.put(
            '/api/contents_additional_access',
            { type: resourceData.type, content_id: resourceData.id, user_id },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;
        if (is_success) {
            setNotification({
                open: true,
                message: 'Access granted successfully',
                type: 'success',
            });

            setKeyword('');
            setSearchList([]);
            fetchContentAccess(resourceData.type, resourceData.id);
        }
    };

    const handleClickSearch = user => {
        grantAccess(user.id);
        setKeyword('');
        setSearchList([]);
    };

    const renderUserInfo = user => {
        return (
            <>
                <div className="UserInfo">
                    <div className="Avatar">
                        <UserAvatar user={user} />
                    </div>
                    <div className="UserLabel">
                        <label className="UserName SmallTitle">{`${user.first_name} ${user.last_name}`}</label>
                        <label className="Email Caption2">{`${user.email}`}</label>
                    </div>
                </div>
            </>
        );
    };

    const handleListSearch = async value => {
        console.log(value)
        setKeyword(value);
        setSearchList([]);
        if (value === '') return;

        let resultSearchList = [];

        let request = await axios.get(`/api/content_assginable_users`, {
            params: {
                privacy_level: resourceData.privacy_level,
                group_id: resourceGroup,
                keyword: value,
                limit: 5,
            },
            headers: await checkTokenExpire().headers,
        });

        const { is_success, result } = request.data;

        if (is_success) {
            console.log(result)
            result.users.forEach(user => {
                resultSearchList.push(
                    <button
                        className="SearchList"
                        onClick={() => handleClickSearch(user)}
                        key={user.id}
                    >
                        {renderUserInfo(user)}
                    </button>,
                );
            });
        }
        setSearchList(resultSearchList);
    };

    const handleClickOption = (e, user) => {
        setUserID(user.id);
        setAnchorEl(e.currentTarget);
    };

    const handleOptionClose = () => {
        setAnchorEl(null);
    };

    const handleDelete = async user_id => {
        const request = await axios.delete('/api/contents_additional_access', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { type: resourceData.type, content_id: resourceData.id, user_id },
        });

        const { is_success } = request.data;

        if (is_success) {
            setNotification({
                open: true,
                message: 'Additional access deleted from user',
                type: 'success',
            });
            setAnchorEl(null);
            fetchContentAccess(resourceData.type, resourceData.id);
        }
    };

    const renderItems = accessList => {
        return (
            <ul className="AccessList">
                {accessList.map(user => (
                    <li key={user.id} className="AccessListUser">
                        {renderUserInfo(user)}
                        <div className="AccessOptions">
                            <HorizontalMenu onClick={e => handleClickOption(e, user)} />
                            <Menu anchorEl={anchorEl} open={openOption} onClose={handleOptionClose}>
                                <MenuItem
                                    onClick={() => handleDelete(userID)}
                                    style={{ width: '150px' }}
                                >
                                    Remove access
                                </MenuItem>
                            </Menu>
                        </div>
                    </li>
                ))}
            </ul>
        );
    };

    const handleOnPressKey = () => {
        setSearchList([]);
        setKeyword('');
    };

    const renderTitle = (
        <div className="ContentAccessModalTitle">
            <label>Additional Accesss</label>
        </div>
    );

    return (
        <>
            <SearchFrameModal
                title={renderTitle}
                icon={<UserPlus size={34} color='#3E7BFA'/>}
                searchType="user"
                isOpen={isOpen}
                onClose={onClose}
                onClick={onClick}
                keyword={keyword}
                onChangeKeyword={handleKeywordChange}
                searchList={searchList}
                onSearchList={handleListSearch}
                onKeyPress={handleOnPressKey}
                selectItems={accessList.length !== 0 && renderItems(accessList)}
            />
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </>
    );
};

export default ResourceAccessModal;
