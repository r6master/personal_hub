import React, {useEffect} from 'react';
import { useDispatch } from 'react-redux';
import { updateNotifications } from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import UserAvatar from '../Common/ETC/UserAvatar';

const NotificationList = props => {
    const {isRemain, notifications } = props;
    const dispatch = useDispatch();

    const renderTime = time_created => {
        const { daysAgo, fullDate } = getLocalTime(time_created);
        if (daysAgo) {
            return (
                <div title={fullDate}>
                    <span className="Caption1" style={{ color: '#B2B2B2' }}>
                        {daysAgo}
                    </span>
                </div>
            );
        } else {
            return (
                <span className="Caption1" style={{ color: '#B2B2B2' }}>
                    {fullDate}
                </span>
            );
        }
    };

    const renderEmptyMenu = (
        <div className="EmptyNotificationMenu">
            <span className="ButtonText3">There's No Noti!</span>
        </div>
    );

    const renderNotificationItem = notificationInfo => {
        const { first_name, last_name, profile_url, time_created, time_read } = notificationInfo;
        return (
            <div key={notificationInfo.id}>
                <div className={"NotificationListItem " + (time_read === null ? 'unread' : '')} 
                    onClick={() => handleRead(notificationInfo)}>
                    <div className="NotificationDescription">
                        <div className="SenderAvatar">
                            {time_read === null ? <div className="DotBadge"></div> : null}
                            <UserAvatar
                                user={{
                                    first_name: first_name,
                                    last_name: last_name,
                                    profile_url: profile_url,
                                }}
                                size={24}
                            />
                        </div>
                        <div>
                            <span className="ButtonText3">{`${first_name} ${last_name} `}</span>
                            <span className="ButtonText4">invites you to</span>
                            <span className="ButtonText3">{` zinospace_talk`}</span>
                        </div>
                    </div>
                    <div>{renderTime(time_created)}</div>
                </div>
            </div>
        );
    };

    const handleReadAll = () => {
        dispatch(updateNotifications({is_read_all: true}));
    };

    const handleRead = (notification) => {
        dispatch(updateNotifications({is_read: true, notification_id: notification.id }));
    }

    return (
        <div className="NotificationMenu">
            <div className="NotificationMenuHeader">
                <span className="SmallTitle">Notification</span>
                { isRemain === true ?
                    <span className="ReadAllBtn ButtonText4" onClick={handleReadAll}>
                        Mark all as read
                    </span>
                    : ''
                }
            </div>
            <div className='NotificationMenuBody'>
                {notifications.length > 0
                    ? notifications.map(notification => {
                        return renderNotificationItem(notification);
                    })
                    : renderEmptyMenu}
            </div>
        </div>
    );
};

export default NotificationList;
