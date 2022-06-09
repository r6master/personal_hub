import { Button } from '@mui/material';
import React from 'react';
import '../Style/Common.css';

import ButtonBaseFrame from '../Button/BaseFrame';
import ContentAccessModal from './ContentAccessModal';
import { useState } from 'react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { AvatarGroup } from '@mui/material';
import { Avatar } from '@mui/material';

const ContentAccess = props => {
    // useEffect(()=>{

    // },[])
    const accessList = useSelector(state => state.content_access.users);
    const [isVisible, setIsVisible] = useState(false);

    const handleModalVisibility = () => {
        setIsVisible(!isVisible);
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
                                {accessList.map(user => renderingAvatar(user))}
                            </AvatarGroup>
                            <Avatar
                                // alt={user.first_name[0] + user.last_name[0]}
                                sx={{
                                    width: '32px',
                                    height: '32px',
                                    // bgcolor: user.profile_color,
                                }}
                            >
                                {`+${accessList.length}`}
                            </Avatar>
                        </>
                    )}
                </div>
            </div>

            <ContentAccessModal
                title={'Additional Access'}
                isVisible={isVisible}
                onClick={handleModalVisibility}
            />
        </>
    );
};

export default ContentAccess;
