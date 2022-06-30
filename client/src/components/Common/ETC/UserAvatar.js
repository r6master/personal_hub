import { Avatar, Tooltip } from '@mui/material';
import * as React from 'react';
import { randomColor } from '../../../utils/randomString';

const UserAvatar = props => {
    const { user, size } = props;

    const [iconSize, setIconSize] = React.useState(32);

    React.useEffect(()=>{
        setIconSize(size);
    },[])

    const renderAvatar = user => {
        try {
            let tempAvatar = null;

            if (user.profile_url === null) {
                tempAvatar = (
                    <Tooltip title={`${user.first_name} ${user.last_name}`}>
                        <Avatar
                            alt={user.first_name[0] + user.last_name[0]}
                            sx={{
                                width: `${iconSize}px`,
                                height: `${iconSize}px`,
                                fontSize: '.75rem',
                                bgcolor: randomColor(user.first_name + user.last_name),
                            }}
                        >
                            {user.first_name[0].toUpperCase()}
                            {user.last_name[0].toUpperCase()}
                        </Avatar>
                    </Tooltip>
                );
            } else {
                tempAvatar = (
                    <Tooltip title={`${user.first_name} ${user.last_name}`}>
                        <Avatar
                            alt={user.first_name[0] + user.last_name[0]}
                            src={user.profile_url}
                            sx={{
                                width: `${iconSize}px`,
                                height: `${iconSize}px`,
                            }}
                        />
                    </Tooltip>
                );
            }

            return tempAvatar;
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    };

    return renderAvatar(user);
};

export default UserAvatar;
