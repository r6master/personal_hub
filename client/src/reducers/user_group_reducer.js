import {
  FETCH_USER_GROUP_REQUEST,
  FETCH_USER_GROUP_SUCCESS,
  FETCH_USER_GROUP_FAIL,
  ADD_USER_TO_GROUP,
  REMOVE_USER_FROM_GROUP,
  RESET_USER_GROUP
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

function userGroupReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_USER_GROUP_REQUEST:
      return {
        ...state,
        data: [],
        is_fetching: payload,
        error_msg: null,
      };
    case FETCH_USER_GROUP_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_USER_GROUP_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case RESET_USER_GROUP:
      return {
        ...state,
        data: [],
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
    default:
      return state;
  }
}

export default userGroupReducer;
