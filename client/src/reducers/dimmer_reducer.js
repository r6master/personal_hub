import { TOGGLE_DIMMER } from '../actions/types';

const INITIAL_STATE = {
  is_active: false
};

function dimmerReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case TOGGLE_DIMMER:
      return {
        ...state,
        is_active: payload
      };
    default:
      return state;
  }
};

export default dimmerReducer;