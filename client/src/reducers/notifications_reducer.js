import { FETCH_NOTIFICATIONS_FROM_FIREBASE, UPDATE_NOTIFICATIONS, SET_UNREAD_NOTIFICATIONS } from '../actions/types';

const INITIAL_STATE = {
    is_remain_unread: false,
    data: [],
};

const checkRemainUnreadNoti = notifications => {
    let is_remain_unread = false;
            
    //set state with payload and also set is_remain_unread as true if there is unread notification
    for (let i = 0; i < notifications.length; i++) {
        if (notifications[i].time_read === null) {
            is_remain_unread = true;
            break;
        }
    }
    return is_remain_unread;
}

const notificationsReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_NOTIFICATIONS_FROM_FIREBASE: {
            payload.data.sort((a, b) => b.time_created - a.time_created);

            let is_remain_unread = checkRemainUnreadNoti(payload.data);

            return {...state, data: payload.data, is_remain_unread };
        }
        case UPDATE_NOTIFICATIONS: {
            const { id, time_read } = payload;
            let notifications = state.data;
            if(notifications?.length > 0) {
                if(id) {
                    //특정 노트 처리
                    //update state.notifications with matched id
                    const idx = notifications.findIndex(element => element.id === id);
                    notifications[idx] = {
                        ...notifications[idx],
                        time_read: time_read,
                    };
                } else {
                    //모든 노트 처리
                    //update all state.notifications
                    for (let i = 0; i < notifications.length; i++) {
                        if (notifications[i].time_read === null) {
                            notifications[i] = {
                                ...notifications[i],
                                time_read: time_read,
                            };
                        }
                    }
                }
    
                let is_remain_unread = checkRemainUnreadNoti(notifications);
            
                return {...state, data: payload.data, is_remain_unread };
            } else {
                return state;
            }
        }
        case SET_UNREAD_NOTIFICATIONS: {
            return {
                ...state,
                is_remain_unread: payload
            }
        }
        default:
            return state;
    }
};

export default notificationsReducer;
