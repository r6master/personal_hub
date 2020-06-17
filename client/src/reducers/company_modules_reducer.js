import { FETCH_COMPANY_MODULES_REQUEST, FETCH_COMPANY_MODULES_SUCCESS, FETCH_COMPANY_MODULES_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: null,
  error_msg: null
};

function companyModulesReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_COMPANY_MODULES_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_COMPANY_MODULES_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null
      };
    case FETCH_COMPANY_MODULES_FAIL:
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

export default companyModulesReducer;