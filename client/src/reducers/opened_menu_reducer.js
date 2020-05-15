import { OPEN_MENU } from '../actions/types';

function openedMenuReducer(state = '', { type, payload }) {
  switch (type) {
    case OPEN_MENU:
      return payload;
    default:
      return state;
  }
};

export default openedMenuReducer;