import { FETCH_FILE_LIST_REQUEST, FETCH_FILE_LIST_SUCCESS, FETCH_FILE_LIST_FAIL, FETCH_FILE_TYPE_ID, DELETE_FILE_SUCCESS, DELETE_FILE_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: '',
  type_id: window.location.pathname === '/cms/scenario' ? '651dfce3-7412-4982-b4de-0fcf27036609' : '9d3447fc-e4b5-4687-9f69-017cdee3a7b8'
};

const fileListReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_FILE_TYPE_ID:
      return {
        ...state,
        type_id: payload
      };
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
        error_msg: ''
      };
    case FETCH_FILE_LIST_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload
      };
    case DELETE_FILE_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        error_msg: null
      };
    case DELETE_FILE_FAIL:
      return {
        ...state,
        is_fetching: false,
        error_msg: payload
      };
    default:
      return state;
  }
};

export default fileListReducer;