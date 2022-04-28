import * as React from 'react';
import { Avatar } from '@mui/material';

const InviteMember = props => {
    const { user, onClick } = props;

    const handleOnClick = () => {
        onClick(user);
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

    return (
        <div className="User" onClick={handleOnClick}>
            <div className="Avatar">{renderingAvatar(user)}</div>
            <label className="UserName">{`${user.first_name} ${user.last_name}`}</label>
            <label className="Email">{`${user.email}`}</label>
        </div>
    );
};

export default InviteMember;
