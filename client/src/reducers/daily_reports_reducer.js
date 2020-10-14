import {
  FETCH_DAILY_REPORTS_REQUEST,
  FETCH_DAILY_REPORTS_SUCCESS,
  FETCH_DAILY_REPORTS_FAIL,
  RESET_DAILY_REPORTS,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

const dailyReportsReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_DAILY_REPORTS_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_DAILY_REPORTS_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_DAILY_REPORTS_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case RESET_DAILY_REPORTS:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default dailyReportsReducer;
