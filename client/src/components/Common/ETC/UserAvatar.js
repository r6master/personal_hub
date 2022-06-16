import { Avatar } from '@mui/material';
import React from 'react';
import { randomColor } from '../../../utils/randomString';

const UserAvatar = props => {
    const { user } = props;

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
                            // bgcolor: user.profile_color,
                            bgcolor: randomColor(user.first_name + user.last_name),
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

    return renderingAvatar(user);
};

export default UserAvatar;
