import {
  FETCH_MY_JOB_LIST_REQUEST,
  FETCH_MY_JOB_LIST_SUCCESS,
  FETCH_MY_JOB_LIST_FAIL,
  RESET_MY_JOB_LIST,
} from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  error_msg: null,
};

function myJobsReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_MY_JOB_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_MY_JOB_LIST_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.results,
        error_msg: null,
      };
    case FETCH_MY_JOB_LIST_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload,
      };
    case RESET_MY_JOB_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default myJobsReducer;
