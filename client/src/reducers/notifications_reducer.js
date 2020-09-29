import { FETCH_NOTIFICATIONS_FROM_FIREBASE } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  unreadCount: 0,
};

const notificationsReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_NOTIFICATIONS_FROM_FIREBASE:
      return payload;
    default:
      return state;
  }
};

export default notificationsReducer;
