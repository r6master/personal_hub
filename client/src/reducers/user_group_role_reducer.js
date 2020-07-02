import { FETCH_USER_GROUP_ROLE_REQUEST, FETCH_USER_GROUP_ROLE_SUCCESS, FETCH_USER_GROUP_ROLE_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null
};

function userGroupRoleReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_USER_GROUP_ROLE_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_USER_GROUP_ROLE_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null
      };
    case FETCH_USER_GROUP_ROLE_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload
      };
    default:
      return state;
  }
}

export default userGroupRoleReducer;