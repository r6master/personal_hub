import { Search } from '@mui/icons-material';
import { InputAdornment } from '@mui/material';
import { FormHelperText } from '@mui/material';
import { Dialog } from '@mui/material';
import { DialogTitle } from '@mui/material';
import { Box } from '@mui/material';
import { Modal } from '@mui/material';
import { Avatar } from '@mui/material';
import { FormControl } from '@mui/material';
import { Button } from '@mui/material';
import { DialogContentText } from '@mui/material';
import { DialogContent } from '@mui/material';
import { OutlinedInput } from '@mui/material';
import { TextField } from '@mui/material';
import { DialogActions } from '@mui/material';
import { FilledInput } from '@mui/material';
import axios from 'axios';
import React from 'react';
import { useState } from 'react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContentAccess } from '../../../actions';
import { authorizeRequest, fetchToken } from '../../../utils/token';
import Cross from '../Button/Cross';
import Notification from '../ETC/Notification';
import BaseFrame from '../Modal/BaseFrame';
import OkMessage from '../Modal/OkMessage';
import '../Style/Common.css';

const ContentAccessModal = props => {
    const { isVisible, title, onClick } = props;

    const dispatch = useDispatch();
    const resource = useSelector(state => state.resource.data);
    const resourceGroup = useSelector(state => state.resource_group.data);
    const privacyLevel = useSelector(state => state.privacy_level);
    const guide = useSelector(state => state.guide.data);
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

    const contentData = resource || guide;

    const privacyLevelUUIDToText = resourcePrivacyLevel => {
        if (resourcePrivacyLevel === privacyLevel.company) return 'COMPANY';
        if (resourcePrivacyLevel === privacyLevel.group) return 'GROUP';
        return null;
    };

    const fetchUser = async (privacyLevel, groupID, keyword) => {
        const privacyLevelText = privacyLevelUUIDToText(privacyLevel);

        const request = await axios.get(
            // `/api/assign_user_company_users?company_id=${companyID}&email=` + email,
            `/api/content_assginable_users?privacy_level=${privacyLevelText}&group_id=${groupID}&keyword=${keyword}`,
            authorizeRequest(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            console.log(result.users);
            setUserList(result.users);
        }
    };
    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleKeyword = e => {
        const searchKeyword = e.target.value;

        setKeyword(searchKeyword);
        fetchUser(resource.privacy_level, (resourceGroup[0] = null), searchKeyword);
    };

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
            // { type: contentData.type, content_id: contentData.id, user_id },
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

    const renderingAvatar = user => {
        try {
            let tempAvatar = null;

            if (user.profile_url === null) {
                console.log(user);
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
            } else {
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
            }

            return tempAvatar;
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    };

    const renderUserInfo = user => {
        return (
            <>
                <div className="UserInfo">
                    <div className="Avatar">{renderingAvatar(user)}</div>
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
            <FormControl sx={{ m: 1 }} fullWidth variant="outlined">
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
            </FormControl>
            {userList?.length !== 0 && keyword && (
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
            )}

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

            <Dialog open={isConfirmModal}>
                <DialogTitle>Grant Access</DialogTitle>
                <DialogContent>
                    {' '}
                    <DialogContentText>{`Do you want to grant access to ${user.email} `}</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setIsConfirmModal()}>Cancel</Button>
                    <Button color="success" onClick={() => grantAccess(user.id)}>
                        Confirm
                    </Button>
                </DialogActions>
            </Dialog>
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
