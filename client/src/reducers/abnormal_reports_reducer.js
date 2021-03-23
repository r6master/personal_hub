import {
  FETCH_ABNORMAL_REPORTS_LIST_REQUEST,
  FETCH_ABNORMAL_REPORTS_LIST_SUCCESS,
  FETCH_ABNORMAL_REPORTS_LIST_FAIL,
  RESET_ABNORMAL_REPORTS_LIST,
  SELECTED_ABNORMAL_REPORTS_FILTER,
} from '../actions/types';
import { getLocalTime } from '../utils/getLocalTime';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  filter: 'ALL',
  error_msg: null,
};

function abnormalReportsReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_ABNORMAL_REPORTS_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_ABNORMAL_REPORTS_LIST_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.map(item => {
          const { fullDate } = getLocalTime(item.time_finish);
          return {
            ...item,
            time_finish: fullDate,
          };
        }),
        error_msg: null,
      };
    case FETCH_ABNORMAL_REPORTS_LIST_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload,
      };
    case SELECTED_ABNORMAL_REPORTS_FILTER:
      return {
        ...state,
        filter: payload,
      };
    case RESET_ABNORMAL_REPORTS_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default abnormalReportsReducer;
