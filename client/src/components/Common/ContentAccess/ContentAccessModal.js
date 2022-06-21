// import React, { useState } from 'react';
// import axios from 'axios';

// import { useDispatch, useSelector } from 'react-redux';
// import { fetchContentAccess } from '../../../actions';
// import { authorizeRequest, fetchToken } from '../../../utils/token';
// import Cross from '../Button/Cross';
// import Notification from '../ETC/Notification';
// import BaseFrame from '../Modal/BaseFrame';
// import SearchBox from '../ETC/SearchBox';
// import UserAvatar from '../ETC/UserAvatar';
// import '../Style/Common.css';

// const ContentAccessModal = props => {
//     const { isVisible, title, onClick } = props;

//     const dispatch = useDispatch();
//     const resource = useSelector(state => state.resource.data);
//     const guide = useSelector(state => state.guide.data);
//     const resourceGroup = useSelector(state => state.resource_group.data);
//     const privacyLevel = useSelector(state => state.privacy_level);
//     const accessList = useSelector(state => state.content_access.users);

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
//             dispatch(fetchContentAccess(contentData.type, contentData.id));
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
//             dispatch(fetchContentAccess(contentData.type, contentData.id));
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

// export default ContentAccessModal;
