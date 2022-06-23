import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { AvatarGroup } from '@mui/material';
import { Avatar } from '@mui/material';

import ARCAccessModal from './ARCAccessModal';
import UserPlus from '../Common/Icon/UserPlus';
import ButtonBaseFrame from '../Common/Button/BaseFrame';
import UserAvatar from '../Common/ETC/UserAvatar';
import './Style/ARC.css';
import { useEffect } from 'react';
// import '../Style/Common.css';

const ARCAccess = props => {
    const { isModifying } = props;

    // const accessList = useSelector(state => state.content_access.users);
    const accessList = useSelector(state => state.users.users);
    const [isVisible, setIsVisible] = useState(false);

    const handleModalVisibility = () => {
        setIsVisible(!isVisible);
    };
    useEffect(() => {
        console.log(accessList);
    }, [accessList]);

    const renderTitle = () => {
        return (
            <span className="ContentAccessModalTitle">
                <div>
                    <UserPlus color={'white'} />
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

                    {isModifying && (
                        <ButtonBaseFrame
                            title="Manage Access"
                            width={'150px'}
                            baseColor={'#1890FF'}
                            fontColor={'white'}
                            height={'35px'}
                            onClick={handleModalVisibility}
                            isDisabled={!isModifying}
                        />
                    )}
                </div>
                <div className="ContentAccessBottom">
                    {accessList && (
                        <>
                            <AvatarGroup>
                                {accessList.map(user => (
                                    <UserAvatar user={user} key={user.id} />
                                ))}
                            </AvatarGroup>
                            {accessList.length !== 0 && (
                                <Avatar
                                    alt="total users"
                                    sx={{
                                        width: '32px',
                                        height: '32px',
                                    }}
                                >
                                    {`+${accessList.length}`}
                                </Avatar>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* <ARCAccessModal
                title={renderTitle()}
                isVisible={isVisible}
                onClick={handleModalVisibility}
            /> */}
        </>
    );
};

export default ARCAccess;
