import {
  FETCH_COMPANY_DATA_REQUEST,
  FETCH_COMPANY_DATA_SUCCESS,
  FETCH_COMPANY_DATA_FAIL,
  RESET_COMPANY_DATA,
  DELETE_COMPANY_LOGO
} from '../actions/types';

const INITIAL_STATE = {
  data: {},
  is_fetching: false,
  error_msg: null
};

const companyReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_COMPANY_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_COMPANY_DATA_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null
      };
    case FETCH_COMPANY_DATA_FAIL:
      return {
        ...state,
        data: {},
        is_fetching: false,
        error_msg: payload
      };
    case DELETE_COMPANY_LOGO:
      return {
        ...state,
        data: {
          ...state.data,
          logo_url: null
        }
      };
    case RESET_COMPANY_DATA:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default companyReducer;