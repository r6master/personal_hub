import {
  FETCH_ATTACHABLE_RESOURCES_LIST_REQUEST,
  FETCH_ATTACHABLE_RESOURCES_LIST_FAIL,
  FETCH_ATTACHABLE_RESOURCES_LIST_SUCCESS,
  RESET_ATTACHABLE_RESOURCES_LIST,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

const attachableResourcesReducer = (
  state = INITIAL_STATE,
  { type, payload }
) => {
  switch (type) {
    case FETCH_ATTACHABLE_RESOURCES_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_ATTACHABLE_RESOURCES_LIST_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_ATTACHABLE_RESOURCES_LIST_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case RESET_ATTACHABLE_RESOURCES_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default attachableResourcesReducer;
