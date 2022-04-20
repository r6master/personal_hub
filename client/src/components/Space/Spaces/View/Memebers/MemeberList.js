import * as React from 'react';
import { Avatar } from '@mui/material';
import MasterBadge from '../../../../Common/ETC/MasterBadge';
import BaseFrameButton from '../../../../Common/Button/BaseFrame';
import UserPlus from '../../../../Common/Icon/UserPlus';
import * as ColorTypes from '../../../../Common/Style/ColorType';

const MemberList = props => {
    const { users, onClick } = props;

    React.useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    const renderingAvatar = () => {
        if (!users) return;

        const result = [];
        for (let i = 0; i < users.length; i++) {
            let tempAvatar = null;
            if (users[i].profile_url === null) {
                tempAvatar = (
                    <Avatar
                        alt={users[i].first_name[0] + users[i].last_name[0]}
                        sx={{
                            width: '70px',
                            height: '70px',
                            bgcolor: users[i].profile_color,
                        }}
                    >
                        {users[i].first_name[0].toUpperCase()}
                        {users[i].last_name[0].toUpperCase()}
                    </Avatar>
                );
            } else {
                tempAvatar = (
                    <Avatar
                        alt={users[i].first_name[0] + users[i].last_name[0]}
                        src={users[i].profile_url}
                        sx={{
                            width: '70px',
                            height: '70px',
                        }}
                    />
                );
            }

            if (users[i].has_control) {
                tempAvatar = (
                    <MasterBadge
                        positionVertical="bottom"
                        positionHorizontal="right"
                        component={tempAvatar}
                    />
                );
            }

            tempAvatar = (
                <div className="Avatar" key={users[i].user_id}>
                    {tempAvatar}
                    <label>{`${users[i].first_name}`}</label>
                    <label>{`${users[i].last_name}`}</label>
                </div>
            );

            result.push(tempAvatar);
        }
        return result;
    };

    return (
        <div className="MemberLayout">
            <div className="MemberContents">{renderingAvatar()}</div>
            <div className="MemberFooter">
                <BaseFrameButton
                    onClick={onClick}
                    icon={<UserPlus size={15} color={ColorTypes.MAINBLUE} />}
                    isOutlined={true}
                    isLoading={false}
                    width="10.375rem"
                    height="2rem"
                    baseColor={ColorTypes.MAINBLUE}
                    title="Invite User"
                />
            </div>
        </div>
    );
};

export default MemberList;
