import {
  FETCH_DAILY_PROGRESS_REQUEST,
  FETCH_DAILY_PROGRESS_SUCCESS,
  FETCH_DAILY_PROGRESS_FAIL,
  RESET_DAILY_PROGRESS,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

const dailyProgressReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_DAILY_PROGRESS_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_DAILY_PROGRESS_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_DAILY_PROGRESS_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case RESET_DAILY_PROGRESS:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default dailyProgressReducer;
