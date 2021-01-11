import {
  FETCH_USERS_LIST_REQUEST,
  FETCH_USERS_LIST_SUCCESS,
  FETCH_USERS_LIST_FAIL,
  REMOVE_USER,
  RESET_USERS_LIST,
  UPDATE_IS_BANNED,
  UPDATE_IS_COMPANY_ADMIN,
  CHANGE_USER_ROLE,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

const usersReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_USERS_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_USERS_LIST_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_USERS_LIST_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case REMOVE_USER:
      return {
        ...state,
        data: state.data.filter(({ id }) => id !== payload),
      };
    case UPDATE_IS_COMPANY_ADMIN:
      return {
        ...state,
        data: state.data.map(user =>
          user.id === payload.id
            ? { ...user, is_company_admin: payload.is_company_admin }
            : user
        ),
      };
    case UPDATE_IS_BANNED:
      return {
        ...state,
        data: state.data.map(user =>
          user.id === payload.id
            ? { ...user, is_banned: payload.is_banned }
            : user
        ),
      };
    case CHANGE_USER_ROLE:
      return {
        ...state,
        data: state.data.map(user => {
          if (user.id === payload.user_id) {
            return {
              ...user,
              is_company_admin:
                payload.role_name === 'Company Admin' ? true : false,
              role_name: payload.role_name,
              role_id: payload.role_id,
            };
          } else {
            return user;
          }
        }),
      };
    case RESET_USERS_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default usersReducer;
