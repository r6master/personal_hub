import { FETCH_PERMISSIONS_REQUEST, FETCH_PERMISSIONS_SUCCESS, FETCH_PERMISSIONS_FAIL, RESET_PERMISSIONS } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null
};

function permissionsReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_PERMISSIONS_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_PERMISSIONS_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null
      };
    case FETCH_PERMISSIONS_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload
      };
    case RESET_PERMISSIONS:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default permissionsReducer;