import { FETCH_RESOURCE_LIST_REQUEST, FETCH_RESOURCE_LIST_SUCCESS, FETCH_RESOURCE_LIST_FAIL } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null
};

function resourcesReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_RESOURCE_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_RESOURCE_LIST_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null
      };
    case FETCH_RESOURCE_LIST_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload
      };
    default:
      return state;
  };
};

export default resourcesReducer;