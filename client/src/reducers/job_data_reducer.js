import {
  FETCH_JOB_DATA_REQUEST,
  FETCH_JOB_DATA_SUCCESS,
  FETCH_JOB_DATA_FAIL, RESET_JOB_DATA,
  CHANGE_JOB_ATTACH,
  CHANGE_WARNING_ATTACH
} from '../actions/types';

const INITIAL_STATE = {
  data: {},
  is_fetching: false,
  error_msg: ''
};

const jobDataReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_JOB_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_JOB_DATA_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: ''
      };
    case FETCH_JOB_DATA_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: {},
        error_msg: payload
      };
    case RESET_JOB_DATA:
      return INITIAL_STATE;
    case CHANGE_JOB_ATTACH:
      return {
        ...state,
        data: {
          ...state.data,
          [payload.type === 'VIEW' ? 'newJobAttachments' : 'attach']: payload.fileList
        }
      };
    case CHANGE_WARNING_ATTACH:
      return {
        ...state,
        data: {
          ...state.data,
          warning: {
            ...state.data.warning,
            [payload.type === 'VIEW' ? 'newWarningAttachments' : 'attach']: payload.fileList
          }
        }
      };
    default:
      return state;
  }
};

export default jobDataReducer;