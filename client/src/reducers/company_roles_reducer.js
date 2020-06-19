import { FETCH_COMPANY_ROLES_REQUEST, FETCH_COMPANY_ROLES_SUCCESS, FETCH_COMPANY_ROLES_FAIL, ADD_COMPANY_ROLE, DELETE_COMPANY_ROLE, RESET_COMPANY_ROLES } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null
};

function companyRolesReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_COMPANY_ROLES_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_COMPANY_ROLES_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null
      };
    case FETCH_COMPANY_ROLES_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload
      };
    case ADD_COMPANY_ROLE:
      return {
        ...state,
        data: [...state.data, payload].sort((a, b) => a.id - b.id)
      };
    case DELETE_COMPANY_ROLE:
      return {
        ...state,
        data: state.data.filter(({ id }) => id !== payload)
      };
    case RESET_COMPANY_ROLES:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default companyRolesReducer;