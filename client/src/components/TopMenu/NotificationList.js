import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateNotificationOnFirebase, updateAllNotificationsOnFirebase, fetchNotificationsFromFirebase } from '../../actions';
import { getLocalTime } from '../../utils/getLocalTime';
import UserAvatar from '../Common/Info/UserAvatar';
import { useHistory } from 'react-router-dom';
import useDisplay from '../../utils/CustomHooks/useDisplay';

const dummyNotifications = [
    {
        last_name:"kim",
time_created:1705466347742,
space_id:"00a6036e-bed1-43ba-8df9-dcc62d4654c3",
desc:"You are invited to soeun kim's space 2024. 1. 17. 오후 1:39:03",
sender_id:"cac48a97-42a1-429d-9165-c6691a9cb69b",
profile_url:null,
first_name:"soeun",
title:"Space invitation",
url: null,
time_read:null,
id:"rjUxsbbtfaM71Hxqp1Qb"
    },
    {
        last_name:"kim",
time_created:1705466347742,
space_id:"00a6036e-bed1-43ba-8df9-dcc62d4654c3",
desc:"You are invited to soeun kim's space 2024. 1. 17. 오후 1:39:03",
sender_id:"cac48a97-42a1-429d-9165-c6691a9cb69b",
profile_url:null,
first_name:"soeun",
title:"Space invitation",
url: null,
time_read:null,
id:"rjUxsbbtfaM71Hxqp1Qb"
    },
    {
        last_name:"kim",
time_created:1705466347742,
space_id:"00a6036e-bed1-43ba-8df9-dcc62d4654c3",
desc:"You are invited to soeun kim's space 2024. 1. 17. 오후 1:39:03",
sender_id:"cac48a97-42a1-429d-9165-c6691a9cb69b",
profile_url:null,
first_name:"soeun",
title:"Space invitation",
url: null,
time_read:null,
id:"rjUxsbbtfaM71Hxqp1Qb"
    },
    {
        last_name:"kim",
time_created:1705466347742,
space_id:"00a6036e-bed1-43ba-8df9-dcc62d4654c3",
desc:"You are invited to soeun kim's space 2024. 1. 17. 오후 1:39:03",
sender_id:"cac48a97-42a1-429d-9165-c6691a9cb69b",
profile_url:null,
first_name:"soeun",
title:"Space invitation",
url: null,
time_read:null,
id:"rjUxsbbtfaM71Hxqp1Qb"
    },
    {
        last_name:"kim",
time_created:1705466347742,
space_id:"00a6036e-bed1-43ba-8df9-dcc62d4654c3",
desc:"You are invited to soeun kim's space 2024. 1. 17. 오후 1:39:03",
sender_id:"cac48a97-42a1-429d-9165-c6691a9cb69b",
profile_url:null,
first_name:"soeun",
title:"Space invitation",
url: null,
time_read:null,
id:"rjUxsbbtfaM71Hxqp1Qb"
    },
    {
        last_name:"kim",
time_created:1705466347742,
space_id:"00a6036e-bed1-43ba-8df9-dcc62d4654c3",
desc:"You are invited to soeun kim's space 2024. 1. 17. 오후 1:39:03",
sender_id:"cac48a97-42a1-429d-9165-c6691a9cb69b",
profile_url:null,
first_name:"soeun",
title:"Space invitation",
url: null,
time_read:null,
id:"rjUxsbbtfaM71Hxqp1Qb"
    },
]

const NotificationList = props => {
    const { userID, handleClickedJoin } = props;
    const dispatch = useDispatch();
    const {display} = useDisplay();
    const history = useHistory();
    const notifications = useSelector(state => state.notifications.data);
    const unreadNotis = useSelector(state => state.notifications.is_remain_unread);

    React.useEffect(() => {
        dispatch(fetchNotificationsFromFirebase(userID));
    }, []);

    // React.useEffect(() => {
    //     console.log('notifications', notifications);
    // }, [notifications]);

    React.useEffect(() => {
        //만약에 읽지않은 노티가 있는데 노티 리스트가 비어있으면 다시 불러온다.
        if (unreadNotis === true && (!notifications || notifications?.length === 0)) {
            dispatch(fetchNotificationsFromFirebase(userID));
        }
    }, [unreadNotis]);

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
                    <button onClick={() => handleJoin(notificationInfo)}>Join</button>
                </div>
            </div>
        );
    };

    const handleReadAll = () => {
        const timeRead = Date.now();
        dispatch(updateAllNotificationsOnFirebase(userID, timeRead));
    };

    const handleRead = (notification) => {
        const timeRead = notification.time_read ? null : Date.now();
        dispatch(updateNotificationOnFirebase(userID, notification.id, timeRead));
    }

    const handleJoin = (notification) => {
        //열려있는 notification menu를 handleClickJoin을 이용해서 닫는다.
        const spaceID = notification.space_id;
        if(spaceID) {
            handleClickedJoin(spaceID);

            //읽음 처리
            const timeRead = notification.time_read ? null : Date.now();
            dispatch(updateNotificationOnFirebase(userID, notification.id, timeRead));
    
            history.push({
                pathname: `/space/view`,
                search: `?space_id=${spaceID}`,
            });
        } else {
            alert('Sorry, This space is not exist.');
        }
    }

    return (
        <div className="NotificationMenu" 
            style={display === 'mobile' ? {width:'100%', height:'100%'} : null}
        >
            <div className="NotificationMenuHeader">
                <span className="SmallTitle">Notification</span>
                { unreadNotis === true ?
                    <span className="ReadAllBtn ButtonText4" onClick={handleReadAll}>
                        Mark all as read
                    </span>
                    : ''
                }
            </div>
            <div className='NotificationMenuBody'
            style={display === 'mobile' ? {maxHeight:'unset', height:'100%'} : null}
            >
                {notifications?.length > 0
                    ? dummyNotifications.map(notification => {
                        return renderNotificationItem(notification);
                    })
                    : renderEmptyMenu}
                {/* {notifications?.length > 0
                    ? notifications.map(notification => {
                        return renderNotificationItem(notification);
                    })
                    : renderEmptyMenu} */}
            </div>
        </div>
    );
};

export default NotificationList;
