import { SELECT_MODULE } from '../actions/types';

function moduleReducer(state = '', { type, payload }) {
  switch (type) {
    case SELECT_MODULE:
      return payload;
    default:
      return state;
  }
};

export default moduleReducer;