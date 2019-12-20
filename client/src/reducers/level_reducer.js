import { FETCH_LEVEL_REQUEST, FETCH_LEVEL_SUCCESS, FETCH_LEVEL_FAIL, RESET_LEVEL_DATA } from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  error: null
};

function levelReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_LEVEL_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_LEVEL_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        [`level${payload.level}`]: payload.data,
        error: null
      };
    case FETCH_LEVEL_FAIL:
      return {
        ...state,
        is_fetching: false,
        error: payload
      };
    case RESET_LEVEL_DATA:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default levelReducer;