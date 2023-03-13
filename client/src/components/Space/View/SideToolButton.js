import { Badge } from '@mui/material';
import React from 'react';

function SideToolButton(props) {
    const { onClick, icon, isActive, activeColor, disabled, isNotification } = props;
    React.useEffect(() => {
        console.log(icon);
        console.log(isNotification);
    }, [isNotification]);

    return (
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
                            border: '2px solid white',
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
    );
}

export default SideToolButton;
