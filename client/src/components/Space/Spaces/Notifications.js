import { IconButton } from '@mui/material';
import React, { useState } from 'react';
import '../Style/Spaces.css';
import ChevronUp from '../../Common/Icon/ChevronUp';
import ChevronDown from '../../Common/Icon/ChevronDown';
import Cross from '../../Common/Icon/Cross';

// 테스트용 임시 Notifications
// const mockNotifications = [
//     {
//         id: 1,
//         company: 'Zinnotech',
//         content: 'ZINNOVERSE 베타버전 릴리즈',
//         announcedDate: '2022.3.21',
//     },
//     {
//         id: 2,
//         company: '한국타이어',
//         content: '2022년도 하반기 유지보수 제휴 업체 모집',
//         announcedDate: '2022.3.20',
//     },
// ];

function Notifications(props) {
    const [showNotifications, setShowNotifications] = useState(true);
    const [mockNotifications, setMockNotifications] = useState([
        {
            id: 1,
            company: 'Zinnotech',
            content: 'ZINNOVERSE 베타버전 릴리즈',
            announcedDate: '2022.3.21',
        },
        {
            id: 2,
            company: '한국타이어',
            content: '2022년도 하반기 유지보수 제휴 업체 모집',
            announcedDate: '2022.3.20',
        },
    ]);

    const handleChevronClick = () => {
        setShowNotifications(!showNotifications);
    };

    const deleteNotifCard = notificationId => {
        let filtered;
        filtered = mockNotifications.filter(notification => notification.id !== notificationId);
        setMockNotifications(filtered);
    };

    const renderNotificationCard = () => {
        const notifCards = mockNotifications.map(notification => {
            return (
                <div className="NotifCard" key={notification.id}>
                    <span className="Company H6">{notification.company}</span>
                    <div
                        className="CardCloseButton"
                        onClick={() => deleteNotifCard(notification.id)}
                    >
                        <Cross size={12} />
                    </div>
                    <span className="content H8">{notification.content}</span>
                    <span className="announcedDate Lead">{notification.announcedDate}</span>
                </div>
            );
        });
        return notifCards;
    };

    return (
        <div className="NotificationLayout">
            <div className=" NotificationTitle">
                <div>
                    <label className="Title">Notifications</label>
                    <label className="SubTitle">지노버스에서 일어나는 다양한 알림과 소식.</label>
                </div>

                <IconButton onClick={handleChevronClick} disableRipple>
                    {showNotifications ? (
                        <ChevronUp size={15} />
                    ) : (
                        <>
                            <span className="NumberOfNotifications MediumLabel">{`${mockNotifications.length} 건`}</span>
                            <ChevronDown size={15} />
                        </>
                    )}
                </IconButton>
            </div>
            {showNotifications ? (
                <>
                    <div className="NotificationContents">
                        {mockNotifications.length !== 0 ? (
                            renderNotificationCard()
                        ) : (
                            <div className="NotificationEmpty H8">
                                <span>모든 Notification을 확인 했습니다.</span>
                            </div>
                        )}
                    </div>
                    <span className="NotificationFooter MediumLabel">전체보기</span>
                </>
            ) : null}
        </div>
    );
}

export default Notifications;
