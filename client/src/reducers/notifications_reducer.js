import { FETCH_NOTIFICATIONS_FROM_FIREBASE, UPDATE_NOTIFICATION, UPDATE_NOTIFICATIONS, SET_UNREAD_NOTIFICATIONS } from '../actions/types';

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
        case UPDATE_NOTIFICATION : {
            const { id } = payload;

            const notifications = state.data.filter(element => element.id !== id);

            let is_remain_unread = checkRemainUnreadNoti(notifications);

            //update state with is_remain_unread and notification
            return {...state, data: notifications, is_remain_unread };

        }
        case UPDATE_NOTIFICATIONS: {
            let is_remain_unread = false;

            //update state with is_remain_unread and notification
            return {...state, data: [], is_remain_unread };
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
