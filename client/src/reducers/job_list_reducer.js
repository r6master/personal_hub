import { FETCH_JOB_LIST_REQUEST, FETCH_JOB_LIST_SUCCESS, FETCH_JOB_LIST_FAIL } from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  errorMsg: null
};

function jobListReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_JOB_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_JOB_LIST_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        errorMsg: null
      };
    case FETCH_JOB_LIST_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        errorMsg: payload
      };
    default:
      return state;
  }
}

export default jobListReducer;