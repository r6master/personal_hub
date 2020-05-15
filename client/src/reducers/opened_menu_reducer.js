import { SELECT_MENU } from '../actions/types';

function openedMenuReducer(state = '', { type, payload }) {
  switch (type) {
    case SELECT_MENU:
      return payload;
    default:
      return state;
  }
};

export default openedMenuReducer;