import { Avatar } from '@mui/material';
import * as React from 'react';
import { extractColorFromName } from '../../../utils/randomString';
import { StyledToolTip } from '../Style/CommonComponentStyle';
import EffectBadge from '../ETC/EffectBadge';
import llmIcon from '../../Common/Icon/LLM.png';


const UserAvatar = props => {
    const { user, size, color, isAvatarTooltip, borderColor, isSpeaking, style } = props;

    const [iconSize, setIconSize] = React.useState(32);
    const [fontSizeName, setFontSizeName] = React.useState('NormalAvatarText');
    const [isTooltip, setIsTooltip] = React.useState(true);

    React.useEffect(() => {
        if (size) {
            setIconSize(size);
        } else {
            setIconSize(32);
        }
        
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
                    <div
                        className='AvatarBox'
                        style={style}>
                        <Avatar
                            alt={user.first_name[0] + user.last_name[0]}
                            sx={{
                                boxSizing: 'border-box',
                                width: `${iconSize}px`,
                                height: `${iconSize}px`,
                                bgcolor: extractColorFromName(user.first_name, user.last_name),
                                border: `2px solid #${borderColor}`,
                            }}
                        >
                            <span className={`AvartarTitle ${fontSizeName}`}>
                                {user.first_name[0].toUpperCase()}
                                {user.last_name[0].toUpperCase()}
                            </span>
                        </Avatar>
                    </div>
       
                );
            } else {
                tempAvatar = (
                    <div
                        className='AvatarBox'
                        style={{
                            ...style,
                            boxSizing: 'border-box',
                            tabindex: '-1',
                        }}>
                        <Avatar
                            src={user.profile_url === 'zinni' ? llmIcon : user.profile_url}
                            sx={{
                                width: `${iconSize}px`,
                                height: `${iconSize}px`,
                                border: `2px solid #${borderColor}`,
                                animation: isSpeaking ? 'pulse 1s infinite' : 'none'
                            }}
                        >
                            <div style={{
                                width: '100%',
                                height: '100%',
                                backgroundColor: extractColorFromName(user.first_name, user.last_name),
                            }}>
                                <span className={`AvartarTitle ${fontSizeName}`}>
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
