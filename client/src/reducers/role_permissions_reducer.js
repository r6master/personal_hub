import {
  FETCH_ROLE_PERMISSIONS_REQUEST,
  FETCH_ROLE_PERMISSIONS_SUCCESS,
  FETCH_ROLE_PERMISSIONS_FAIL,
  RESET_ROLE_PERMISSIONS,
  ADD_COMPANY_ROLE,
  DELETE_COMPANY_ROLE,
  ADD_ROLE_PERMISSIONS,
  DELETE_ROLE_PERMISSIONS,
  CHANGE_ROLE_NAME,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

function rolePermissionsReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_ROLE_PERMISSIONS_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_ROLE_PERMISSIONS_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null,
      };
    case FETCH_ROLE_PERMISSIONS_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload,
      };
    case ADD_COMPANY_ROLE:
      return {
        ...state,
        data: [
          ...state.data,
          {
            company_id: payload.company_id,
            role_id: payload.id,
            role_name: payload.name,
            permissions: [],
          },
        ],
      };
    case DELETE_COMPANY_ROLE:
      return {
        ...state,
        data: state.data.filter(({ role_id }) => role_id !== payload),
      };
    case ADD_ROLE_PERMISSIONS:
      return {
        ...state,
        data: state.data.map(role_permission =>
          role_permission.role_id === payload.role_id &&
          role_permission.role_name !== 'Company Admin'
            ? {
                ...role_permission,
                permissions: [
                  ...role_permission.permissions,
                  {
                    id: payload.permission_id,
                    parent_id: payload.parent_id,
                    name: payload.permission_name,
                  },
                ],
              }
            : role_permission
        ),
      };
    case DELETE_ROLE_PERMISSIONS:
      return {
        ...state,
        data: state.data.map(role_permission =>
          role_permission.role_id === payload.role_id &&
          role_permission.role_name !== 'Company Admin'
            ? {
                ...role_permission,
                permissions: role_permission.permissions.filter(
                  ({ id }) => id !== payload.permission_id
                ),
              }
            : role_permission
        ),
      };
    case CHANGE_ROLE_NAME:
      return {
        ...state,
        data: state.data.map(role =>
          role.role_id === payload.role_id
            ? {
                ...role,
                role_name: payload.role_name,
              }
            : role
        ),
      };
    case RESET_ROLE_PERMISSIONS:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default rolePermissionsReducer;
