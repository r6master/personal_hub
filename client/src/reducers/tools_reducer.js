import { FETCH_TOOLS_DATA_REQUEST, FETCH_TOOLS_DATA_SUCCESS, FETCH_TOOLS_DATA_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  error_msg: '',
  is_fetching: false
}

function toolsReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_TOOLS_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_TOOLS_DATA_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: ''
      };
    case FETCH_TOOLS_DATA_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload
      }
    default:
      return state;
  }
};

export default toolsReducer;