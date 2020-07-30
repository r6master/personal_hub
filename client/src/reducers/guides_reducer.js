import { FETCH_GUIDE_LIST_REQUEST, FETCH_GUIDE_LIST_SUCCESS, FETCH_GUIDE_LIST_FAIL } from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  error_msg: null
};

function guidesReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_GUIDE_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_GUIDE_LIST_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.results,
        error_msg: null
      };
    case FETCH_GUIDE_LIST_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload
      };
    default:
      return state;
  }
}

export default guidesReducer;