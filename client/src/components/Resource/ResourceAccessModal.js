import React, { useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, MenuItem } from '@mui/material';
import { setUsers } from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import HorizontalMenu from '../Common/Button/HorizontalMenu';
import Notification from '../Common/ETC/Notification';
import UserAvatar from '../Common/ETC/UserAvatar';
import SearchFrameModal from '../Common/Modal/SearchFrame';

const ResourceAccessModal = props => {
    const { isOpen, onClick, onClose } = props;

    const dispatch = useDispatch();
    const resourceData = useSelector(state => state.resource.data);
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
            authorizeRequest(),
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
            authorizeRequest(),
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
                        <label className="UserName H8">{`${user.first_name} ${user.last_name}`}</label>
                        <label className="Email SmallLabel">{`${user.email}`}</label>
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

        let request = await axios.get(`/api/content_assginable_users`, {
            params: {
                privacy_level: resourceData.privacy_level,
                // privacy_level: privacyLevelUUIDToText(resourceData.privacy_level),
                group_id: resourceGroup,
                keyword: value,
                limit: 5,
            },
            headers: authorizeRequest().headers,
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

    return (
        <>
            <SearchFrameModal
                title="Assign User"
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

// import React, { useState } from 'react';
// import axios from 'axios';

// import { useDispatch, useSelector } from 'react-redux';
// // import { fetchContentAccess } from '../../actions';

// import './Style/Resource.css';
// import { authorizeRequest, fetchToken } from '../../utils/token';
// import UserAvatar from '../Common/ETC/UserAvatar';
// import SearchBox from '../Common/ETC/SearchBox';
// import Cross from '../Common/Button/Cross';
// import BaseFrame from '../Common/Modal/BaseFrame';
// import Notification from '../Common/ETC/Notification';

// const ResourceAccessModal = props => {
//     const { isVisible, title, onClick } = props;

//     const dispatch = useDispatch();
//     const resource = useSelector(state => state.resource.data);
//     const guide = useSelector(state => state.guide.data);
//     const resourceGroup = useSelector(state => state.resource_group.data);
//     const privacyLevel = useSelector(state => state.privacy_level);
//     const accessList = useSelector(state => state.users.users);

//     const [keyword, setKeyword] = useState('');
//     const [userList, setUserList] = useState([]);
//     const [notification, setNotification] = useState({
//         open: false,
//         message: null,
//         type: null,
//     });

//     const contentData = resource.id ? resource : guide;

//     const privacyLevelUUIDToText = contentPrivacyLevel => {
//         if (contentPrivacyLevel === privacyLevel.company) return 'COMPANY';
//         if (contentPrivacyLevel === privacyLevel.group) return 'GROUP';
//         return null;
//     };

//     const handleClickSearch = user => {
//         grantAccess(user.id);
//         setKeyword('');
//         setUserList([]);
//     };

//     const handleListSearch = async value => {
//         setKeyword(value);
//         setUserList([]);
//         if (value === '') return;

//         let resultSearchList = [];

//         let request = await axios.get(`/api/content_assginable_users`, {
//             params: {
//                 privacy_level: privacyLevelUUIDToText(contentData.privacy_level),
//                 group_id: resourceGroup,
//                 keyword: value,
//                 limit: 5,
//             },
//             headers: authorizeRequest().headers,
//         });

//         const { is_success, result } = request.data;

//         if (is_success) {
//             result.users.forEach(user => {
//                 resultSearchList.push(
//                     <button
//                         className="SpaceSearchList"
//                         onClick={() => handleClickSearch(user)}
//                         key={user.id}
//                     >
//                         {renderUserInfo(user)}
//                     </button>,
//                 );
//             });
//         }
//         setUserList(resultSearchList);
//     };

//     const handleNotificationClose = () => {
//         setNotification({ ...notification, open: false });
//     };

//     const handleKeyword = value => {
//         setKeyword(value);
//     };

//     const handleDelete = async user_id => {
//         const request = await axios.delete('/api/contents_additional_access', {
//             headers: { Authorization: `Bearer ${fetchToken()}` },
//             data: { type: contentData.type, content_id: contentData.id, user_id },
//         });

//         const { is_success } = request.data;

//         if (is_success) {
//             setNotification({
//                 open: true,
//                 message: 'Additional access deleted from user',
//                 type: 'success',
//             });
//             // dispatch(fetchContentAccess(contentData.type, contentData.id));
//         }
//     };

//     const grantAccess = async user_id => {
//         // Check if user is already on the list
//         const isExist = accessList?.find(user => user.id === user_id);
//         if (isExist) {
//             setNotification({
//                 open: true,
//                 message: 'This user already has access',
//                 type: 'warning',
//             });
//             return;
//         }

//         const request = await axios.put(
//             '/api/contents_additional_access',
//             { type: contentData.type, content_id: contentData.id, user_id },
//             authorizeRequest(),
//         );
//         const { is_success } = request.data;
//         if (is_success) {
//             setNotification({
//                 open: true,
//                 message: 'Access granted successfully',
//                 type: 'success',
//             });

//             setKeyword('');
//             setUserList([]);
//             // dispatch(fetchContentAccess(contentData.type, contentData.id));
//         }
//     };

//     const renderUserInfo = user => {
//         return (
//             <>
//                 <div className="UserInfo">
//                     <div className="Avatar">
//                         <UserAvatar user={user} />
//                     </div>
//                     <div className="UserLabel">
//                         <label className="UserName H8">{`${user.first_name} ${user.last_name}`}</label>
//                         <label className="Email SmallLabel">{`${user.email}`}</label>
//                     </div>
//                 </div>
//             </>
//         );
//     };

//     const renderContents = (
//         <div className="ContentAccessModal">
//             <div className="AccessUserSearch">
//                 <SearchBox
//                     width={'90%'}
//                     searchType="User"
//                     onSearchList={handleListSearch}
//                     searchList={userList}
//                     keyword={keyword}
//                     onChangeKeyword={handleKeyword}
//                     onKeyPress={handleKeyword}
//                 />
//             </div>

//             {accessList && (
//                 <ul className="AccessList">
//                     {accessList.map(user => (
//                         <li key={user.id} className="AccessListUser">
//                             {renderUserInfo(user)}
//                             <div className="DeleteAccess">
//                                 <Cross size={16} onClick={() => handleDelete(user.id)} />
//                             </div>
//                         </li>
//                     ))}
//                 </ul>
//             )}
//         </div>
//     );

//     return (
//         <>
//             <BaseFrame
//                 isOpen={isVisible}
//                 title={title}
//                 contents={renderContents}
//                 width={'650px'}
//                 minHeight={'300px'}
//                 onClick={() => {
//                     onClick();
//                     setKeyword('');
//                     setUserList([]);
//                 }}
//             />
//             <Notification
//                 visible={notification.open}
//                 type={notification.type}
//                 message={notification.message}
//                 onClose={handleNotificationClose}
//             />
//         </>
//     );
// };

// export default ResourceAccessModal;
