import {
  FETCH_COMPANY_DOMAINS_REQUEST,
  FETCH_COMPANY_DOMAINS_SUCCESS,
  FETCH_COMPANY_DOMAINS_FAIL,
  ADD_COMPANY_DOMAIN,
  DELETE_COMPANY_DOMAIN,
  RESET_COMPANY_DOMAINS,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

const companyDomainsReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_COMPANY_DOMAINS_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_COMPANY_DOMAINS_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_COMPANY_DOMAINS_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case ADD_COMPANY_DOMAIN:
      return {
        ...state,
        data: [...state.data, payload].sort((a, b) => {
          if (a.domain.toLowerCase() > b.domain.toLowerCase()) return 1;
          if (a.domain.toLowerCase() < b.domain.toLowerCase()) return -1;
          return 0;
        }),
      };
    case DELETE_COMPANY_DOMAIN:
      return {
        ...state,
        data: state.data.filter(({ id }) => id !== payload),
      };
    case RESET_COMPANY_DOMAINS:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default companyDomainsReducer;
