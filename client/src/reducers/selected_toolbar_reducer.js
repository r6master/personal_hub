import { SELECT_TOOLBAR } from '../actions/types';

function selectedToolbarReducer(state = '', { type, payload }) {
  switch (type) {
    case SELECT_TOOLBAR:
      return payload;
    default:
      return state;
  };
};

export default selectedToolbarReducer;