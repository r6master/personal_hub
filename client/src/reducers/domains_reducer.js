import { FETCH_DOMAIN_LIST_REQUEST, FETCH_DOMAIN_LIST_SUCCESS, FETCH_DOMAIN_LIST_FAIL, ADD_DOMAIN, DELETE_DOMAIN, RESET_DOMAIN_LIST } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null
};

const domainsReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_DOMAIN_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_DOMAIN_LIST_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null
      };
    case FETCH_DOMAIN_LIST_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload
      };
    case ADD_DOMAIN:
      return {
        ...state,
        data: [...state.data, payload].sort((a, b) => a.company_id - b.company_id)
      };
    case DELETE_DOMAIN:
      return {
        ...state,
        data: state.data.filter(({ id }) => id !== payload)
      };
    case RESET_DOMAIN_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default domainsReducer;