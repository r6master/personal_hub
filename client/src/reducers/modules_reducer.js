import { FETCH_COMPANY_MODULES_DATA_REQUEST, FETCH_COMPANY_MODULES_DATA_SUCCESS, FETCH_COMPANY_MODULES_DATA_FAIL } from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  error_msg: null
};

function modulesReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_COMPANY_MODULES_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload,
        data: [],
        error_msg: null
      };
    case FETCH_COMPANY_MODULES_DATA_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null
      };
    case FETCH_COMPANY_MODULES_DATA_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload
      };
    default:
      return state;
  }
}

export default modulesReducer;