import { Badge } from '@mui/material';
import React from 'react';
import { StyledToolTip } from '../../Common/Style/CommonComponentStyle';

function SideToolButton(props) {
    const { onClick, icon, isActive, activeColor, disabled, isNotification, title } = props;

    return (
        <StyledToolTip title={title} arrow>
            <div
                className={'ControlButton'}
                style={{
                    backgroundColor: isActive ? activeColor : null,
                    pointerEvents: disabled ? 'none' : 'unset',
                }}
                onClick={onClick}
            >
                {isNotification ? (
                    <Badge
                        color="error"
                        overlap="circular"
                        badgeContent="  "
                        variant="dot"
                        sx={{
                            '& .MuiBadge-badge': {
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                            },
                        }}
                    >
                        {icon}
                    </Badge>
                ) : (
                    icon
                )}
            </div>
        </StyledToolTip>
    );
}

export default SideToolButton;
