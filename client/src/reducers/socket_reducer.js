import { SAVE_WEBSOCKET_DATA } from '../actions/types';

const socketReducer = (state = [], { type, payload }) => {
  switch (type) {
    case SAVE_WEBSOCKET_DATA:
      return payload;
    default:
      return state;
  }
};

export default socketReducer;

