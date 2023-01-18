import { Badge } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import Alarm from '../Common/Button/Alarm';

function NotificationIcon(props) {
    const unreadNotification = useSelector(state => state.notifications.unreadCount);
    const badgeStyles = {
        right: '7px',
        top: '7px',
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        background: '#FF6565',
        border: '1.2px solid #FFFFFF',
    };

    return (
        <Badge
            sx={{
                '& .MuiBadge-badge': badgeStyles,
            }}
            color="error"
            overlap="circular"
            variant={unreadNotification !== 0 ? 'dot' : null}
        >
            <Alarm />
        </Badge>
    );
}

export default NotificationIcon;
