import {
  FETCH_REPORT_DATA_REQUEST,
  FETCH_REPORT_DATA_SUCCESS,
  FETCH_REPORT_DATA_FAIL,
  RESET_REPORT_DATA,
} from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: {},
  error_msg: null,
};

function reportReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_REPORT_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_REPORT_DATA_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.reports.find(({ report_id }) => report_id === payload.id),
        error_msg: null,
      };
    case FETCH_REPORT_DATA_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: {},
        error_msg: payload,
      };
    case RESET_REPORT_DATA:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default reportReducer;
