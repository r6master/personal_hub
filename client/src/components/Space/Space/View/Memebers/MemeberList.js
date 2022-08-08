import * as React from 'react';
import { Avatar } from '@mui/material';
import MasterBadge from '../../../../Common/ETC/MasterBadge';
import BaseFrameButton from '../../../../Common/Button/BaseFrame';
import UserPlus from '../../../../Common/Icon/UserPlus';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import UserAvatar from '../../../../Common/ETC/UserAvatar';

const MemberList = props => {
    const { users, onClick } = props;

    const renderAvatar = () => {
        if (!users) return;

        const result = [];
        for (let i = 0; i < users.length; i++) {
            let tempAvatar = null;
            tempAvatar = <UserAvatar user={users[i]} />;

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
            <div className="MemberContents">{renderAvatar()}</div>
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
