import {
  FETCH_ASSIGNED_GUIDE_USERS_DATA_REQUEST,
  FETCH_ASSIGNED_GUIDE_USERS_DATA_SUCCESS,
  FETCH_ASSIGNED_GUIDE_USERS_DATA_FAIL,
  RESET_ASSIGNED_GUIDE_USERS_DATA,
  ASSIGN_GUIDE_TO_USER,
  REMOVE_GUIDE_FROM_USER,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

function assignedGuideUsersReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_ASSIGNED_GUIDE_USERS_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_ASSIGNED_GUIDE_USERS_DATA_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_ASSIGNED_GUIDE_USERS_DATA_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case RESET_ASSIGNED_GUIDE_USERS_DATA:
      return INITIAL_STATE;
    case ASSIGN_GUIDE_TO_USER:
      return {
        ...state,
        data: [...state.data, payload],
      };
    case REMOVE_GUIDE_FROM_USER:
      return {
        ...state,
        data: state.data.filter(({ id }) => id !== payload),
      };
    default:
      return state;
  }
}

export default assignedGuideUsersReducer;
