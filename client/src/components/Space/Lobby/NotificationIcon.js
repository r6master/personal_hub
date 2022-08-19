import { Badge } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import Alarm from '../../Common/Button/Alarm';

function NotificationIcon(props) {
    const unreadNotification = useSelector(state => state.notifications.unreadCount);
    return (
        <Badge badgeContent={unreadNotification} color="primary" overlap="circular">
            <Alarm size={'36'} />
        </Badge>
    );
}

export default NotificationIcon;
