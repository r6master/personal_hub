// import React, { useState } from 'react';
// import '../Style/Common.css';

// import ButtonBaseFrame from '../Button/BaseFrame';
// import ContentAccessModal from './ContentAccessModal';
// import { useSelector } from 'react-redux';
// import { AvatarGroup } from '@mui/material';
// import { Avatar } from '@mui/material';
// import UserAvatar from '../ETC/UserAvatar';
// import UserPlusIcon from '../Icon/UserPlus';

// const ContentAccess = props => {
//     const { isModifying } = props;

//     const accessList = useSelector(state => state.content_access.users);
//     const [isVisible, setIsVisible] = useState(false);

//     const handleModalVisibility = () => {
//         setIsVisible(!isVisible);
//     };

//     const renderTitle = () => {
//         return (
//             <span className="ContentAccessModalTitle">
//                 <div>
//                     <UserPlusIcon color={'white'} />
//                 </div>
//                 Additional Accesss
//             </span>
//         );
//     };

//     return (
//         <>
//             <div className="ContentAccess">
//                 <div className="ContentAccessTop">
//                     <span className="H8">Additional Access</span>

//                     {isModifying && (
//                         <ButtonBaseFrame
//                             title="Manage Access"
//                             width={'150px'}
//                             baseColor={'#1890FF'}
//                             fontColor={'white'}
//                             height={'35px'}
//                             onClick={handleModalVisibility}
//                             isDisabled={!isModifying}
//                         />
//                     )}
//                 </div>
//                 <div className="ContentAccessBottom">
//                     {accessList && (
//                         <>
//                             <AvatarGroup>
//                                 {accessList.map(user => (
//                                     <UserAvatar user={user} key={user.id} />
//                                 ))}
//                             </AvatarGroup>
//                             {accessList.length !== 0 && (
//                                 <Avatar
//                                     alt="total users"
//                                     sx={{
//                                         width: '32px',
//                                         height: '32px',
//                                     }}
//                                 >
//                                     {`+${accessList.length}`}
//                                 </Avatar>
//                             )}
//                         </>
//                     )}
//                 </div>
//             </div>

//             <ContentAccessModal
//                 title={renderTitle()}
//                 isVisible={isVisible}
//                 onClick={handleModalVisibility}
//             />
//         </>
//     );
// };

// export default ContentAccess;
