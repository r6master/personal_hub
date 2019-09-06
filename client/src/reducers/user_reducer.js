import { FETCH_USER_REQUEST, FETCH_USER_SUCCESS, FETCH_USER_FAIL, RESET_USER_DATA } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null
};

const userReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_USER_REQUEST:
      return {
        ...state,
        data: [],
        is_fetching: payload,
        error_msg: null
      };
    case FETCH_USER_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null
      };
    case FETCH_USER_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload
      };
    case RESET_USER_DATA:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default userReducer;