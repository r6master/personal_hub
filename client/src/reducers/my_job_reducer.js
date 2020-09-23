import {
  FETCH_MY_JOB_DATA_REQUEST,
  FETCH_MY_JOB_DATA_SUCCESS,
  FETCH_MY_JOB_DATA_FAIL,
  RESET_MY_JOB_DATA,
} from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: {},
  error_msg: null,
};

function myJobReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_MY_JOB_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_MY_JOB_DATA_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null,
      };
    case FETCH_MY_JOB_DATA_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: {},
        error_msg: payload,
      };
    case RESET_MY_JOB_DATA:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default myJobReducer;
