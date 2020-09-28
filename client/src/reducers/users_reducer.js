import {
  FETCH_USERS_LIST_REQUEST,
  FETCH_USERS_LIST_SUCCESS,
  FETCH_USERS_LIST_FAIL,
  REMOVE_USER,
  RESET_USERS_LIST,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

const usersReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_USERS_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_USERS_LIST_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_USERS_LIST_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case REMOVE_USER:
      return {
        ...state,
        data: state.data.filter(({ id }) => id !== payload),
      };
    case RESET_USERS_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default usersReducer;
