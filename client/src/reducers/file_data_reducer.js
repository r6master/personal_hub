import { FETCH_FILE_LIST_REQUEST, FETCH_FILE_DATA_REQUEST, FETCH_FILE_DATA_SUCCESS, FETCH_FILE_DATA_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: {},
  is_fetching: false,
  error_msg: ''
};

const fileDataReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_FILE_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
        data: {},
        error_msg: ''
      };
    case FETCH_FILE_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload,
        data: {},
        error_msg: ''
      };
    case FETCH_FILE_DATA_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: ''
      };
    case FETCH_FILE_DATA_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: {},
        error_msg: payload
      }
    default:
      return state;
  }
};

export default fileDataReducer;