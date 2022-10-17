import { IconButton } from '@mui/material';
import React, { useState } from 'react';
import '../Style/Spaces.css';
import ChevronUp from '../../Common/Icon/ChevronUp';
import ChevronDown from '../../Common/Icon/ChevronDown';
import Cross from '../../Common/Icon/Cross';

function Notifications(props) {
    const [notifications, setNotifications] = useState([]);

    const [showNotifications, setShowNotifications] = useState(false);

    const handleChevronClick = () => {
        setShowNotifications(!showNotifications);
    };

    const deleteNotifCard = notificationId => {
        let filtered;
        filtered = notifications.filter(notification => notification.id !== notificationId);
        setNotifications(filtered);
    };

    const renderNotificationCard = () => {
        const notifCards = notifications.map(notification => {
            return (
                <div className="NotifCard" key={notification.id}>
                    <div className="Company Title3">
                        {notification.company ? notification.company : ' '}
                    </div>
                    <div
                        className="CardCloseButton"
                        onClick={() => deleteNotifCard(notification.id)}
                    >
                        <Cross size={12} />
                    </div>
                    <span className="content SmallTitle">{notification.content}</span>
                    <span className="announcedDate DropdownButtonText">{notification.announcedDate}</span>
                </div>
            );
        });
        return notifCards;
    };

    return (
        <div className="NotificationLayout">
            <div className=" NotificationTitle">
                <div>
                    <label className="Title1">Notifications</label>
                    <label className="Small">지노버스에서 일어나는 다양한 알림과 소식.</label>
                </div>

                <IconButton onClick={handleChevronClick} disableRipple>
                    {showNotifications ? (
                        <ChevronUp size={15} />
                    ) : (
                        <>
                            <span className="NumberOfNotifications Caption1">{`${notifications.length} 건`}</span>
                            <ChevronDown size={15} />
                        </>
                    )}
                </IconButton>
            </div>
            {showNotifications ? (
                <>
                    <div className="NotificationContents">
                        {notifications.length !== 0 ? (
                            renderNotificationCard()
                        ) : (
                            <div className="NotificationEmpty SmallTitle">
                                <span className="SmallTitle">모든 Notification을 확인 했습니다.</span>
                            </div>
                        )}
                    </div>
                    <span className="NotificationFooter Caption1">전체보기</span>
                </>
            ) : null}
        </div>
    );
}

export default Notifications;
