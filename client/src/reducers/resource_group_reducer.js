import { FETCH_RESOURCE_GROUP_REQUEST, FETCH_RESOURCE_GROUP_SUCCESS, FETCH_RESOURCE_GROUP_FAIL, CHANGE_RESOURCE_GROUP, RESET_RESOURCE_GROUP } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: null,
  error_msg: null
};

function resourceGroupReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_RESOURCE_GROUP_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_RESOURCE_GROUP_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null
      };
    case FETCH_RESOURCE_GROUP_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload
      };
    case CHANGE_RESOURCE_GROUP:
      return {
        ...state,
        data: payload
      };
    case RESET_RESOURCE_GROUP:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default resourceGroupReducer;