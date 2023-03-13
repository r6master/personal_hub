import { Avatar } from '@mui/material';
import * as React from 'react';
import { randomColor } from '../../../utils/randomString';
import { StyledToolTip } from '../../Common/Style/CommonComponentStyle';
import EffectBadge from './EffectBadge';

const UserAvatar = props => {
    const { user, size, color, isAvatarTooltip } = props;

    const [iconSize, setIconSize] = React.useState(32);
    const [isTooltip, setIsTooltip] = React.useState(true);

    React.useEffect(() => {
        console.log(user);
        setIconSize(size);
        if (isAvatarTooltip === false) {
            setIsTooltip(false);
        }
    }, []);

    const renderAvatar = user => {
        try {
            let tempAvatar = null;

            if (user.profile_url === null) {
                tempAvatar = (
                    <Avatar
                        alt={user.first_name[0] + user.last_name[0]}
                        sx={{
                            width: `${iconSize}px`,
                            height: `${iconSize}px`,
                            bgcolor: randomColor(user.first_name + user.last_name),
                            border: '1px solid #E6E6E6',
                        }}
                    >
                        <span className={iconSize >= 150 ? 'ProfileAvatarText' : 'AvatarText'}>
                            {user.first_name[0].toUpperCase()}
                            {user.last_name[0].toUpperCase()}
                        </span>
                    </Avatar>
                );
            } else {
                tempAvatar = (
                    <div
                        style={{
                            backgroundColor: '#ffffff',
                            borderRadius: '50%',
                            tabindex: '-1',
                            border: 'none',
                        }}
                    >
                        <Avatar
                            alt={user.first_name[0] + user.last_name[0]}
                            src={user.profile_url}
                            sx={{
                                width: `${iconSize}px`,
                                height: `${iconSize}px`,
                            }}
                        />
                    </div>
                );
            }

            if (isTooltip === true) {
                tempAvatar = (
                    <StyledToolTip title={`${user.first_name} ${user.last_name}`} arrow>
                        {tempAvatar}
                    </StyledToolTip>
                );
            }

            if (color) {
                tempAvatar = (
                    <EffectBadge
                        color={color}
                        positionVertical={'bottom'}
                        positionHorizontal={'right'}
                        variant="dot"
                        component={tempAvatar}
                    />
                );
            }

            return tempAvatar;
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log(user);
                console.log(e.message, e);
            }
        }
    };

    return renderAvatar(user);
};

export default UserAvatar;
