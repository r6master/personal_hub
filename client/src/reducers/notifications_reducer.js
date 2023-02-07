import { FETCH_NOTIFICATIONS_FROM_FIREBASE, UPDATE_NOTIFICATIONS } from '../actions/types';

const INITIAL_STATE = {
  data: [],
};

const notificationsReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_NOTIFICATIONS_FROM_FIREBASE:
      payload.data.sort((a,b) => b.time_created - a.time_created);
      return payload
    case UPDATE_NOTIFICATIONS:
      const {id, is_read_all, time_read } = payload;
      let notifications = state.data;
      if (is_read_all === true) {
        for (let i = 0; i < notifications.length; i++) {
          if (notifications[i].time_read === null) {
            notifications[i] = {
              ...notifications[i],
              time_read: time_read
            };
          }
        }
      } else {
        const idx = notifications.findIndex(element => element.id === id);
        notifications[idx] = {
          ...notifications[idx],
          time_read: time_read
        };
      }
      return {
        ...state,
        data: [...notifications]
      }
    default:
      return state;
  }
};

export default notificationsReducer;
