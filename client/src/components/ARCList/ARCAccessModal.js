/* eslint-disable */
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Menu, MenuItem } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { checkTokenExpire, fetchToken } from '../../utils/auth';
import { setUsers } from '../../actions';
import UserAvatar from '../Common/ETC/UserAvatar';
import SearchFrameModal from '../Common/Modal/SearchFrame';
import HorizontalMenu from '../Common/Button/HorizontalMenu';
import Notification from '../Common/ETC/Notification';

const ARCAccessModal = props => {
    const { isOpen, onClick, onClose } = props;

    const dispatch = useDispatch();
    const privacy_level = useSelector(state => state.privacy_level.privacy_level);
    const resourceGroup = useSelector(state => state.resource_group.data);
    const guideData = useSelector(state => state.guide.data);
    const accessList = useSelector(state => state.users.users);
    const [searchList, setSearchList] = useState([]);
    const [privacyLevel, setPrivacyLevel] = useState({});
    const [keyword, setKeyword] = useState('');
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });
    const [anchorEl, setAnchorEl] = useState(null);
    const [userID, setUserID] = useState('');
    const openOption = Boolean(anchorEl);

    useEffect(() => {
        let tempObject = {};
        privacy_level.map(element => {
            tempObject[element.level.toLowerCase()] = element.id;
        });
        setPrivacyLevel(tempObject);
    }, [privacy_level]);

    const privacyLevelUUIDToText = contentPrivacyLevel => {
        if (contentPrivacyLevel === privacyLevel.company) return 'COMPANY';
        if (contentPrivacyLevel === privacyLevel.group) return 'GROUP';
        return null;
    };

    const fetchContentAccess = async (contentType, contentID) => {
        const request = await axios.get(
            `/api/contents_additional_access?type=${contentType}&content_id=${contentID}`,
            checkTokenExpire(),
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
            { type: guideData.type, content_id: guideData.id, user_id },
            checkTokenExpire(),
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
            fetchContentAccess(guideData.type, guideData.id);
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
        setKeyword(value);
        setSearchList([]);
        if (value === '') return;

        let resultSearchList = [];
        const { headers } = await checkTokenExpire();
        let request = await axios.get(`/api/content_assginable_users`, {
            params: {
                privacy_level: privacyLevelUUIDToText(guideData.privacy_level),
                group_id: resourceGroup,
                keyword: value,
                limit: 5,
            },
            headers,
        });

        const { is_success, result } = request.data;

        if (is_success) {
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

    const handleKeywordChange = value => {
        setKeyword(value);
    };

    const handleClickOption = (e, user) => {
        setUserID(user.id);
        setAnchorEl(e.currentTarget);
    };

    const handleOptionClose = () => {
        setAnchorEl(null);
    };

    const handleDelete = async user_id => {
        const request = await axios.delete(
            '/api/contents_additional_access',
            {
                headers: { Authorization: `Bearer ${fetchToken()}` },
                data: { type: guideData.type, content_id: guideData.id, user_id },
            },
            await checkTokenExpire(),
        );

        const { is_success } = request.data;

        if (is_success) {
            setNotification({
                open: true,
                message: 'Additional access deleted from user',
                type: 'success',
            });
            setAnchorEl(null);
            fetchContentAccess(guideData.type, guideData.id);
            // dispatchEvent;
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
                                    style={{ width: '9.375rem' }}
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
        // setKeyword(addUser.email);
        setSearchList([]);
        setKeyword('');
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    return (
        <>
            <SearchFrameModal
                isOpen={isOpen}
                title="Assign User"
                searchType="user"
                onClose={onClose}
                keyword={keyword}
                onChangeKeyword={handleKeywordChange}
                onClick={onClick}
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

export default ARCAccessModal;
