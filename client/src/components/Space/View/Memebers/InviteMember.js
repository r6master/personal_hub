import * as React from 'react';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import { devLogger } from '../../../../utils/logger';

const InviteMember = props => {
    const { user, onClick } = props;

    const handleOnClick = () => {
        onClick(user);
    };

    const renderAvatar = user => {
        try {
            let tempAvatar = null;
            tempAvatar = <UserAvatar user={user} />;

            return tempAvatar;
        } catch (e) {
            devLogger('[ERROR] ' + e.message);
        }
    };

    return (
        <div className="User" onClick={handleOnClick}>
            <div className="Avatar">{renderAvatar(user)}</div>
            <label className="UserName">{`${user.first_name} ${user.last_name}`}</label>
            <label className="Email">{`${user.email}`}</label>
        </div>
    );
};

export default InviteMember;
