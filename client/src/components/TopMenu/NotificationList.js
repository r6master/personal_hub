import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateNotificationOnFirebase, fetchNotificationsFromFirebase } from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import UserAvatar from '../Common/ETC/UserAvatar';
import { useHistory } from 'react-router-dom';

const NotificationList = props => {
    const { userID } = props;
    const dispatch = useDispatch();
    const history = useHistory();
    const notifications = useSelector(state => state.notifications.data);

    const isRemain = React.useRef(false);

    React.useEffect(() => {
        dispatch(fetchNotificationsFromFirebase(userID));
    }, []);

    React.useEffect(() => {
        if(!notifications) return;
        const unRead = notifications.filter(notification => !notification.time_read);

        if(unRead.length > 0) {
            isRemain.current = true;
        } else {
            isRemain.current = false;
        }

    }, [notifications]);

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
                                <div className={`DotBadge ${notificationInfo.time_read ? 'Read' : 'Unread'}`}  onClick={() => handleRead(notificationInfo)}></div>
                                {renderTime(time_created)}
                            </div>
                        </div>
                        <div className="NotificationInfoBottom">
                            {`from ${first_name} ${last_name}`}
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
        const timeRead = Date.now();
        dispatch(updateNotificationOnFirebase(userID, null, timeRead));
    };

    const handleRead = (notification) => {
        const timeRead = notification.time_read ? null : Date.now();
        dispatch(updateNotificationOnFirebase(userID, notification.id, timeRead));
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
                { isRemain.current === true ?
                    <span className="ReadAllBtn ButtonText4" onClick={handleReadAll}>
                        Mark all as read
                    </span>
                    : ''
                }
            </div>
            <div className='NotificationMenuBody'>
                {notifications?.length > 0
                    ? notifications.map(notification => {
                        return renderNotificationItem(notification);
                    })
                    : renderEmptyMenu}
            </div>
        </div>
    );
};

export default NotificationList;
