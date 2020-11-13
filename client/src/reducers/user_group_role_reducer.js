import {
  FETCH_USER_GROUP_ROLE_REQUEST,
  FETCH_USER_GROUP_ROLE_SUCCESS,
  FETCH_USER_GROUP_ROLE_FAIL,
  ADD_USER_TO_GROUP,
  REMOVE_USER_FROM_GROUP,
  CHANGE_USER_ROLE,
  RESET_USER_GROUP_ROLE,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

function userGroupRoleReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_USER_GROUP_ROLE_REQUEST:
      return {
        ...state,
        data: [],
        is_fetching: payload,
        error_msg: null,
      };
    case FETCH_USER_GROUP_ROLE_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_USER_GROUP_ROLE_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case ADD_USER_TO_GROUP:
      return {
        ...state,
        data: [...state.data, payload],
      };
    case REMOVE_USER_FROM_GROUP:
      return {
        ...state,
        data: state.data.filter(({ id }) => id !== payload),
      };
    case CHANGE_USER_ROLE:
      return {
        ...state,
        data: state.data.map(item => {
          if (
            item.user_id === payload.user_id &&
            item.group_id === payload.group_id
          ) {
            return {
              ...item,
              role_name: payload.role_name,
            };
          } else {
            return item;
          }
        }),
      };
    case RESET_USER_GROUP_ROLE:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default userGroupRoleReducer;
