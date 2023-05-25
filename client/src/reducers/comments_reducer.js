import {
  FETCH_COMMENTS_REQUEST,
  FETCH_COMMENTS_SUCCESS,
  FETCH_COMMENTS_FAIL,
  RESET_COMMENTS_LIST,
} from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  total_count: null,
  error_msg: null,
};

function commentsReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_COMMENTS_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_COMMENTS_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.data,
        total_count: payload.total_count,
        error_msg: null,
      };
    case FETCH_COMMENTS_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        total_count: null,
        error_msg: payload,
      };
    case RESET_COMMENTS_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default commentsReducer;
