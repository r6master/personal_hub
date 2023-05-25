import { FETCH_CURRENT_USER_REQUEST, FETCH_CURRENT_USER_SUCCESS, FETCH_CURRENT_USER_FAIL, CHANGE_USER_PROFILE_URL, DELETE_USER_PROFILE_URL } from '../actions/types';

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
    case CHANGE_USER_PROFILE_URL:
      return {
        ...state,
        data: {
          ...state.data,
          profile_url: payload
        }
      };
    case DELETE_USER_PROFILE_URL:
      return {
        ...state,
        data: {
          ...state.data,
          profile_url: null
        }
      };
    default:
      return state;
  }
};

export default currentUserReducer;