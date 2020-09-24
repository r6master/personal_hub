import {
  FETCH_REPORT_LIST_REQUEST,
  FETCH_REPORT_LIST_SUCCESS,
  FETCH_REPORT_LIST_FAIL,
  RESET_REPORT_LIST,
} from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  error_msg: null,
};

function reportsReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_REPORT_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_REPORT_LIST_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null,
      };
    case FETCH_REPORT_LIST_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload,
      };
    case RESET_REPORT_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default reportsReducer;
