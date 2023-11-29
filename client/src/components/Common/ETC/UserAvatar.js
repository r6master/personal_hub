import { Avatar } from '@mui/material';
import * as React from 'react';
import { randomColor } from '../../../utils/randomString';
import { StyledToolTip } from '../../Common/Style/CommonComponentStyle';
import EffectBadge from './EffectBadge';
import llmIcon from '../../Common/Icon/LLM.png';


const UserAvatar = props => {
    // const { user, size, color, isAvatarTooltip, isController } = props;
    const { user, size, color, isAvatarTooltip, borderColor } = props;

    const [iconSize, setIconSize] = React.useState(32);
    const [fontSizeName, setFontSizeName] = React.useState('NormalAvatarText');
    const [isTooltip, setIsTooltip] = React.useState(true);

    React.useEffect(() => {
        setIconSize(size);
        if (isAvatarTooltip === false) {
            setIsTooltip(false);
        }
    }, []);

    React.useEffect(() => {
        if (iconSize >= 150) setFontSizeName('ProfileAvatarText');
        else if (iconSize <= 24) setFontSizeName('MentionAvatarText');
    }, [iconSize]);

    const renderAvatar = user => {
        try {
            if (!user.first_name || !user.last_name) return;
            let tempAvatar = null;

            if (!user.profile_url) {
                tempAvatar = (
                    <Avatar
                        alt={user.first_name[0] + user.last_name[0]}
                        sx={{
                            boxSizing: 'border-box',
                            width: `${iconSize}px`,
                            height: `${iconSize}px`,
                            bgcolor: randomColor(user.first_name + user.last_name),
                            // border: isController === true ? '3px solid #6FCD5F' : '1px solid #E6E6E6'
                            border: `2px solid #${borderColor}`
                        }}
                    >
                        <span className={`AvatarText ${fontSizeName}`}>
                            {user.first_name[0].toUpperCase()}
                            {user.last_name[0].toUpperCase()}
                        </span>
                    </Avatar>
                );
            } else {
                tempAvatar = (
                    <div style={{
                        boxSizing: 'border-box',
                        backgroundColor: '#ffffff',
                        borderRadius: '50%',
                        tabindex: '-1',
                        // border: isController === true ? '3px solid #6FCD5F' : 'none'
                        // border: `4px solid #${borderColor}`
                    }}>
                        <Avatar
                            src={user.profile_url === 'zinnia' ? llmIcon : user.profile_url}
                            sx={{
                                width: `${iconSize}px`,
                                height: `${iconSize}px`,
                                border: `2px solid #${borderColor}`
                            }}
                        >
                            <div style={{
                                width: '100%',
                                height: '100%',
                                backgroundColor: randomColor(user.first_name + user.last_name),
                            }}>
                                <span className={`AvatarText ${fontSizeName}`}>
                                    {user.first_name[0].toUpperCase()}
                                    {user.last_name[0].toUpperCase()}
                                </span>
                            </div>
                        </Avatar>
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

    return (<>{user && renderAvatar(user)}</>);
};

export default UserAvatar;
