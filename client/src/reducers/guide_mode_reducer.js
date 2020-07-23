import { SET_GUIDE_MODE } from '../actions/types';

const guideModeReducer = (state = '', { type, payload }) => {
  switch (type) {
    case SET_GUIDE_MODE:
      return payload;
    default:
      return state;
  }
};

export default guideModeReducer;