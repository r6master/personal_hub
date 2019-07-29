import { FETCH_FILE_LIST_REQUEST, FETCH_FILE_LIST_SUCCESS, FETCH_FILE_LIST_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  errorMsg: ''
};

const fileListReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_FILE_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
        data: [],
        errMsg: ''
      };
    case FETCH_FILE_LIST_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        errorMsg: ''
      };
    case FETCH_FILE_LIST_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        errorMsg: payload
      };
    default:
      return state;
  }
};

export default fileListReducer;