import { FETCH_NOTIFICATIONS_FROM_FIREBASE } from '../actions/types';

const notificationsReducer = (state = [], { type, payload }) => {
  switch (type) {
    case FETCH_NOTIFICATIONS_FROM_FIREBASE:
      return payload;
    default:
      return state;
  }
};

export default notificationsReducer;
