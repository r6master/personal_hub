import { FETCH_COMPANY_LIST_REQUEST, FETCH_COMPANY_LIST_SUCCESS, FETCH_COMPANY_LIST_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null
};

const companyReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_COMPANY_LIST_REQUEST:
      return {
        ...state,
        data: [],
        is_fetching: payload,
        error_msg: null
      };
    case FETCH_COMPANY_LIST_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null
      };
    case FETCH_COMPANY_LIST_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload
      };
    default:
      return state;
  }
};

export default companyReducer;