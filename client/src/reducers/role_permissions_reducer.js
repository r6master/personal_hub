import { FETCH_ROLE_PERMISSIONS_REQUEST, FETCH_ROLE_PERMISSIONS_SUCCESS, FETCH_ROLE_PERMISSIONS_FAIL, RESET_ROLE_PERMISSIONS } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null
};

function rolePermissionsReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_ROLE_PERMISSIONS_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_ROLE_PERMISSIONS_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null
      };
    case FETCH_ROLE_PERMISSIONS_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload
      };
    case RESET_ROLE_PERMISSIONS:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default rolePermissionsReducer;