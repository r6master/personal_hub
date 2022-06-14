import React, { useState, useEffect } from 'react';
import { Search } from '@mui/icons-material';
import { InputAdornment, Avatar, FormControl, FilledInput } from '@mui/material';
import axios from 'axios';

import { useDispatch, useSelector } from 'react-redux';
import { fetchContentAccess } from '../../../actions';
import { authorizeRequest, fetchToken } from '../../../utils/token';
import Cross from '../Button/Cross';
import Notification from '../ETC/Notification';
import BaseFrame from '../Modal/BaseFrame';
import SearchBox from '../ETC/SearchBox';
import '../Style/Common.css';
import ConfirmAccessModal from '../../Modals/ConfirmAccessModal';
import UserAvatar from '../ETC/UserAvatar';

const ContentAccessModal = props => {
    const { isVisible, title, onClick } = props;

    const dispatch = useDispatch();
    const resource = useSelector(state => state.resource.data);
    const guide = useSelector(state => state.guide.data);
    const resourceGroup = useSelector(state => state.resource_group.data);
    const privacyLevel = useSelector(state => state.privacy_level);
    const accessList = useSelector(state => state.content_access.users);
    const currentUser = useSelector(state => state.current_user.data);
    const [keyword, setKeyword] = useState('');
    const [isConfirmModal, setIsConfirmModal] = useState(false);
    const [userList, setUserList] = useState([]);
    const [user, setUser] = useState({});
    const [notification, setNotification] = useState({
        open: false,
        message: null,
        type: null,
    });

    const contentData = resource.id ? resource : guide;

    const privacyLevelUUIDToText = contentPrivacyLevel => {
        if (contentPrivacyLevel === privacyLevel.company) return 'COMPANY';
        if (contentPrivacyLevel === privacyLevel.group) return 'GROUP';
        return null;
    };

    // const fetchUser = async (privacyLevel, groupID, keyword) => {
    //     const privacyLevelText = privacyLevelUUIDToText(privacyLevel);

    //     const request = await axios.get(
    //         // `/api/assign_user_company_users?company_id=${companyID}&email=` + email,
    //         `/api/content_assginable_users?privacy_level=${privacyLevelText}&group_id=${groupID}&keyword=${keyword}`,
    //         authorizeRequest(),
    //     );
    //     const { is_success, result } = request.data;

    //     if (is_success) {
    //         console.log(result.users);
    //         setUserList(result.users);
    //     }
    // };

    const handleClickSearch = user => {
        setIsConfirmModal(true);
        setUser(user);
        setKeyword('');
        setUserList([]);
    };

    const handleSearchList = async value => {
        setKeyword(value);
        setUserList([]);
        if (value === '') return;

        let resultSearchList = [];

        let request = await axios.get(
            `/api/content_assginable_users?privacy_level=${'COMPANY'}&group_id=${
                resourceGroup[0] || null
            }&keyword=${value}`,
            authorizeRequest(),
        );

        const { is_success, result } = request.data;
        console.log({ is_success, result });
        if (is_success) {
            result.users.map(user => {
                resultSearchList.push(
                    <button className="SpaceSearchList" onClick={() => handleClickSearch(user)}>
                        {renderUserInfo(user)}{' '}
                    </button>,
                );
            });
        }
        setUserList(resultSearchList);
    };

    const closeConfirmModal = () => {
        setIsConfirmModal();
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleKeyword = value => {
        setKeyword(value);
        // fetchUser(resource.privacy_level, (resourceGroup[0] = null), value);
    };
    // const handleKeyword = e => {
    //     const searchKeyword = e.target.value;

    //     setKeyword(searchKeyword);
    //     fetchUser(resource.privacy_level, (resourceGroup[0] = null), searchKeyword);
    // };

    const handleClickUser = user => {
        setIsConfirmModal(!isConfirmModal);
        setUser(user);
    };

    const handleDelete = async user_id => {
        const request = await axios.delete('/api/contents_additional_access', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { type: contentData.type, content_id: contentData.id, user_id },
        });

        const { is_success } = request.data;

        if (is_success) {
            setNotification({
                open: true,
                message: 'Additional access deleted from user',
                type: 'success',
            });
            dispatch(fetchContentAccess(contentData.type, contentData.id));
        }
    };

    const grantAccess = async user_id => {
        // Check if user already has access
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
            { type: contentData.type, content_id: contentData.id, user_id },
            authorizeRequest(),
        );
        const { is_success } = request.data;
        if (is_success) {
            setNotification({
                open: true,
                message: 'Access granted successfully',
                type: 'success',
            });
            setIsConfirmModal();
            setKeyword('');
            setUserList([]);
            dispatch(fetchContentAccess(contentData.type, contentData.id));
        }
    };

    const renderUserInfo = user => {
        return (
            <>
                <div className="UserInfo">
                    {/* <div className="Avatar">{renderingAvatar(user)}</div> */}
                    <div className="Avatar">
                        <UserAvatar user={user} />
                    </div>
                    <div className="UserLabel">
                        <label className="UserName H8">{`${user.first_name} ${user.last_name}`}</label>
                        <label className="Email SmallLabel">{`${user.email}`}</label>
                    </div>
                </div>
            </>
        );
    };

    const renderContents = (
        <div className="ContentAccessModal">
            {/* <FormControl sx={{ m: 1 }} fullWidth variant="outlined">
                <FilledInput
                    fullWidth
                    sx={{ padding: '0.3rem 0.5rem' }}
                    endAdornment={
                        <InputAdornment position="end">
                            <Search />
                        </InputAdornment>
                    }
                    onChange={handleKeyword}
                    // onKeyDown={handleSubmit}
                    value={keyword}
                />
            </FormControl> */}
            <div className="AccessUserSearch">
                <SearchBox
                    onSearchList={handleSearchList}
                    searchList={userList}
                    keyword={keyword}
                    onChangeKeyword={handleKeyword}
                />
            </div>
            {/* {userList?.length !== 0 && keyword && (
                <ul className="SearchResult">
                    {userList?.map(user => (
                        <li
                            key={user.id}
                            className="SearchedUser"
                            onClick={() => handleClickUser(user)}
                        >
                            {renderUserInfo(user)}
                        </li>
                    ))}
                </ul>
            )} */}

            {accessList && (
                <ul className="AccessList">
                    {accessList.map(user => (
                        <li key={user.id} className="AccessListUser">
                            {renderUserInfo(user)}
                            <div className="DeleteAccess">
                                <Cross size={16} onClick={() => handleDelete(user.id)} />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );

    return (
        <>
            <BaseFrame
                isOpen={isVisible}
                title={title}
                contents={renderContents}
                width={'650px'}
                // height={'300px'}
                minHeight={'300px'}
                onClick={() => {
                    onClick();
                    setKeyword('');
                }}
            />
            <ConfirmAccessModal
                user={user}
                onClick={closeConfirmModal}
                onConfirm={grantAccess}
                isOpen={isConfirmModal}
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

export default ContentAccessModal;
