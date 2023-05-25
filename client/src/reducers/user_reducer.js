import { FETCH_USER_DATA_REQUEST, FETCH_USER_DATA_SUCCESS, FETCH_USER_DATA_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: {},
  is_fetching: false,
  error_msg: null
};

const usersReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_USER_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_USER_DATA_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null
      };
    case FETCH_USER_DATA_FAIL:
      return {
        ...state,
        data: {},
        is_fetching: false,
        error_msg: payload
      };
    default:
      return state;
  }
};

export default usersReducer;