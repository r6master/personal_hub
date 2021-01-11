import { FETCH_CURRENT_USER_REQUEST, FETCH_CURRENT_USER_SUCCESS, FETCH_CURRENT_USER_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: '',
  is_fetching: null,
  error_msg: null
};

const currentUserReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_CURRENT_USER_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_CURRENT_USER_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null
      };
    case FETCH_CURRENT_USER_FAIL:
      return {
        ...state,
        data: '',
        is_fetching: false,
        error_msg: payload
      };
    default:
      return state;
  }
};

export default currentUserReducer;