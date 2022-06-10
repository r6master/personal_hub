import { Button } from '@mui/material';
import React, { useState, useEffect } from 'react';
import '../Style/Common.css';

import ButtonBaseFrame from '../Button/BaseFrame';
import ContentAccessModal from './ContentAccessModal';

import { useSelector } from 'react-redux';
import { AvatarGroup } from '@mui/material';
import { Avatar } from '@mui/material';
import UserAvatar from '../ETC/UserAvatar';
import UserPlusIcon from '../Icon/UserPlus';
import { randomColor } from '../../../utils/randomString';

const ContentAccess = props => {
    // useEffect(()=>{

    // },[])
    const accessList = useSelector(state => state.content_access.users);
    const [isVisible, setIsVisible] = useState(false);

    const handleModalVisibility = () => {
        setIsVisible(!isVisible);
    };

    // const renderingAvatar = user => {
    //     try {
    //         let tempAvatar = null;

    //         if (user.profile_url === null) {
    //             console.log(user);
    //             tempAvatar = (
    //                 <Avatar
    //                     alt={user.first_name[0] + user.last_name[0]}
    //                     sx={{
    //                         width: '32px',
    //                         height: '32px',
    //                         bgcolor: randomColor(user.first_name + user.last_name),
    //                     }}
    //                 >
    //                     {user.first_name[0].toUpperCase()}
    //                     {user.last_name[0].toUpperCase()}
    //                 </Avatar>
    //             );
    //         } else {
    //             tempAvatar = (
    //                 <Avatar
    //                     alt={user.first_name[0] + user.last_name[0]}
    //                     src={user.profile_url}
    //                     sx={{
    //                         width: '32px',
    //                         height: '32px',
    //                     }}
    //                 />
    //             );
    //         }

    //         return tempAvatar;
    //     } catch (e) {
    //         console.log('[ERROR] ' + e.message);
    //     }
    // };

    const renderTitle = () => {
        return (
            <span className="ContentAccessModalTitle">
                <div>
                    <UserPlusIcon color={'white'} />
                </div>
                Additional Accesss
            </span>
        );
    };

    return (
        <>
            <div className="ContentAccess">
                <div className="ContentAccessTop">
                    <span className="H8">Additional Access</span>
                    {/* <Button variant="contained">Manage Access</Button> */}
                    <ButtonBaseFrame
                        title="Manage Access"
                        width={'150px'}
                        baseColor={'#1890FF'}
                        fontColor={'white'}
                        height={'35px'}
                        onClick={handleModalVisibility}
                    />
                </div>
                <div className="ContentAccessBottom">
                    {accessList && (
                        <>
                            <AvatarGroup>
                                {/* {accessList.map(user => renderingAvatar(user))} */}
                                {accessList.map(user => (
                                    <UserAvatar user={user} />
                                ))}
                            </AvatarGroup>
                            {accessList.length !== 0 && (
                                <Avatar
                                    // alt={user.first_name[0] + user.last_name[0]}
                                    sx={{
                                        width: '32px',
                                        height: '32px',
                                        // bgcolor: ,
                                    }}
                                >
                                    {`+${accessList.length}`}
                                </Avatar>
                            )}
                        </>
                    )}
                </div>
            </div>

            <ContentAccessModal
                // title={'Additional Access'}
                title={renderTitle()}
                isVisible={isVisible}
                onClick={handleModalVisibility}
            />
        </>
    );
};

export default ContentAccess;
