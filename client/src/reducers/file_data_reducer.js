import { FETCH_FILE_LIST_REQUEST, FETCH_FILE_DATA_REQUEST, FETCH_FILE_DATA_SUCCESS, FETCH_FILE_DATA_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: {},
  is_fetching: false,
  errMsg: ''
};

const fileDataReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_FILE_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
        data: {},
        errMsg: ''
      };
    case FETCH_FILE_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload,
        data: {},
        errMsg: ''
      };
    case FETCH_FILE_DATA_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        errMsg: ''
      };
    case FETCH_FILE_DATA_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: {},
        errMsg: payload
      }
    default:
      return state;
  }
};

export default fileDataReducer;