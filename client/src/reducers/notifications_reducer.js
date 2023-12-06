import { FETCH_NOTIFICATIONS_FROM_FIREBASE, UPDATE_NOTIFICATIONS, SET_UNREAD_NOTIFICATIONS } from '../actions/types';

const INITIAL_STATE = {
    isRemainUnread: false,
    data: [],
};

const notificationsReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_NOTIFICATIONS_FROM_FIREBASE:
            payload.data.sort((a, b) => b.time_created - a.time_created);

            let isRemainUnread = false;
            
            //set state with payload and also set isRemainUnread as true if there is unread notification
            for (let i = 0; i < payload.data.length; i++) {
                if (payload.data[i].time_read === null) {
                    isRemainUnread = true;
                    break;
                }
            }

            return {
                ...state,
                data: [...payload.data],
                isRemainUnread
            }
        case UPDATE_NOTIFICATIONS:
            const { id, time_read } = payload;
            let notifications = state.data;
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
        
            console.log(notifications.toString());
            return {
                ...state,
                data: [...notifications],
            };
        case SET_UNREAD_NOTIFICATIONS:
            return {
                ...state,
                isRemainUnread: payload
            }
        default:
            return state;
    }
};

export default notificationsReducer;
