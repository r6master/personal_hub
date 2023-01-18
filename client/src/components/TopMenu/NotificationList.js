import Axios from 'axios';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotificationsFromFirebase } from '../../actions';
import { checkTokenExpire } from '../../utils/auth';
import { getLocalTime } from '../../utils/getLocalTime';
import UserAvatar from '../Common/ETC/UserAvatar';

const NotificationList = props => {
    const dispatch = useDispatch();
    const notifications = useSelector(state => state.notifications);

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
            <>
                <div className="NotificationListItem">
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
            </>
        );
    };

    const handleReadAll = async () => {
        const request = await Axios.put(
            '/api/inapp_noti',
            {
                is_read_all: true,
            },
            await checkTokenExpire(),
        );
        const { is_success, message } = request.data;
        if (is_success) {
            await dispatch(fetchNotificationsFromFirebase());
        } else {
            console.log(message);
        }
    };

    return (
        <div className="NotificationMenu">
            <div className="NotificationMenuHeader">
                <span className="SmallTitle">Notification</span>
                {
                    <span className="ButtonText4" onClick={handleReadAll}>
                        Mark all as read
                    </span>
                }
            </div>
            {notifications.unreadCount !== 0
                ? notifications.data.map(notification => {
                      return renderNotificationItem(notification);
                  })
                : renderEmptyMenu}
        </div>
    );
};

export default NotificationList;
