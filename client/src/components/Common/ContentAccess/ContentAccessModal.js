import { Search } from '@mui/icons-material';
import { InputAdornment } from '@mui/material';
import { FormHelperText } from '@mui/material';
import { Avatar } from '@mui/material';
import { FormControl } from '@mui/material';
import { FilledInput } from '@mui/material';
import axios from 'axios';
import React from 'react';
import { useState } from 'react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContentAccess } from '../../../actions';
import { authorizeRequest } from '../../../utils/token';
import BaseFrame from '../Modal/BaseFrame';
import OkMessage from '../Modal/OkMessage';
import '../Style/Common.css';

const ContentAccessModal = props => {
    const { isVisible, title } = props;

    const dispatch = useDispatch();
    // const resource = useSelector(state => state.resource.data);
    const accessList = useSelector(state => state.content_access.users);
    const currentUser = useSelector(state => state.current_user.data);
    const [keyword, setKeyword] = useState('');
    const [isConfirmModal, setIsConfirmModal] = useState(false);
    // const [accessList, setAccessList] = useState([]);
    const [user, setUser] = useState(null);
    const [errMessage, setErrMessage] = useState('');

    // useEffect(async () => {
    //     await dispatch(fetchContentAccess(resource.type, resource.id));
    //     // setAccessList( );
    // }, []);
    useEffect(async () => {
        console.log(accessList, 'acc');
        // setAccessList( );
    }, [accessList]);

    const handleConfirmModal = () => {
        setIsConfirmModal(!isConfirmModal);
    };

    const fetchUser = async (companyID, email) => {
        // try {
        if (/\S+@\S+\.\S+/.test(email)) {
            const request = await axios.get(
                `/api/assign_user_domain_user?email=` + email,
                authorizeRequest(),
            );
            const { is_success, users } = request.data;
            if (users.length === 0) setErrMessage('User does not exist');

            setUser(users);
            handleConfirmModal();
        } else {
            setErrMessage('Please enter valid email address');
        }
    };

    const handleSubmit = e => {
        if (e.key === 'Enter') fetchUser(currentUser.company_id, keyword);
    };

    const handleKeyword = e => {
        setKeyword(e.target.value);
    };

    const renderingAvatar = user => {
        try {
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

    const renderUserInfo = () => {
        return (
            <>
                {accessList.map(user => {
                    return (
                        <div>
                            <div className="Avatar">{renderingAvatar(user)}</div>
                            <div className="userLabel">
                                <label className="UserName">{`${user.first_name} ${user.last_name}`}</label>
                                <label className="Email">{`${user.email}`}</label>
                            </div>
                        </div>
                    );
                })}
            </>
        );
    };

    const renderContents = (
        <div className="ContentAccessModal">
            <FormControl fullWidth>
                <FilledInput
                    fullWidth
                    endAdornment={
                        <InputAdornment position="end">
                            <Search />
                        </InputAdornment>
                    }
                    onChange={handleKeyword}
                    onKeyDown={handleSubmit}
                    value={keyword}
                    error={errMessage ? true : false}
                />
                {errMessage && (
                    <FormHelperText error id="component-error-text">
                        {errMessage}
                    </FormHelperText>
                )}
            </FormControl>
            {/* <div className="SearchResult">{accessList.length !== 0 && renderUserInfo()}</div> */}
            {/* {accessList && <div className="SearchResult">{renderUserInfo(accessList)}</div>} */}
            {accessList && <div className="SearchResult">{renderUserInfo()}</div>}
        </div>
    );

    return (
        <>
            <BaseFrame isOpen={isVisible} title={title} contents={renderContents} width={'500px'} />
            {user && (
                <OkMessage
                    visible={isConfirmModal}
                    title={'Grant Access'}
                    message={`Do you want to grant access to this user `}
                    // message={`Do you want to grant access to ${
                    //     user?.first_name[0] + user?.last_name[0]
                    // } `}
                />
            )}
        </>
    );
};

export default ContentAccessModal;
