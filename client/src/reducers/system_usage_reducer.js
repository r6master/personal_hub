import {
  FETCH_SYSTEM_USAGE_REQUEST,
  FETCH_SYSTEM_USAGE_SUCCESS,
  FETCH_SYSTEM_USAGE_FAIL,
  RESET_SYSTEM_USAGE,
} from '../actions/types';

const INITIAL_STATE = {
  data: {},
  error_msg: '',
  is_fetching: false,
};

function systemUsageReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_SYSTEM_USAGE_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_SYSTEM_USAGE_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: '',
      };
    case FETCH_SYSTEM_USAGE_FAIL:
      return {
        ...state,
        data: {},
        is_fetching: false,
        error_msg: payload,
      };
    case RESET_SYSTEM_USAGE:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default systemUsageReducer;
