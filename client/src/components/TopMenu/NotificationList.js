import React, {useEffect} from 'react';
import { useDispatch } from 'react-redux';
import { updateNotifications } from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import UserAvatar from '../Common/ETC/UserAvatar';
import { useHistory } from 'react-router-dom';

const NotificationList = props => {
    const {isRemain, notifications } = props;
    const dispatch = useDispatch();
    const history = useHistory();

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
            <div className="NotificationListItem" key={notificationInfo.id}>
                <div className="NotificationHeader">
                    <div className="SenderAvatar">
                        <UserAvatar
                            user={{
                                first_name: first_name,
                                last_name: last_name,
                                profile_url: profile_url,
                            }}
                            size={32}
                        />
                    </div>
                    <div className="NotificationInfo">
                        <div className="NotificationInfoTop">
                            <div className="NotificationTitle">{notificationInfo.title}</div>
                            <div className="NotificationTime">
                                {time_read === null ? <div className="DotBadge" onClick={() => handleRead(notificationInfo)}></div> : null}
                                {renderTime(time_created)}
                            </div>
                        </div>
                        <div className="NotificationInfoBottom">
                            {`from ${first_name} ${last_name})`}
                        </div>
                        <div className="NotificationDetail">{notificationInfo.desc}</div>
                    </div>
                </div>
                <div className="NotificationAction">
                    <button onClick={() => handleJoin(notificationInfo.space_id)}>Join</button>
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

    const handleJoin = spaceID => {
        console.log('join space');

        history.push({
            pathname: `/space/view`,
            search: `?space_id=${spaceID}`,
        });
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
