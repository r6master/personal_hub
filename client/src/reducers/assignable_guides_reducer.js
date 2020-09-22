import {
  FETCH_ASSIGNABLE_GUIDE_LIST_REQUEST,
  FETCH_ASSIGNABLE_GUIDE_LIST_SUCCESS,
  FETCH_ASSIGNABLE_GUIDE_LIST_FAIL,
  RESET_ASSIGNABLE_GUIDE_LIST,
} from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  error_msg: null,
};

function assignableGuidesReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_ASSIGNABLE_GUIDE_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_ASSIGNABLE_GUIDE_LIST_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.results,
        error_msg: null,
      };
    case FETCH_ASSIGNABLE_GUIDE_LIST_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload,
      };
    case RESET_ASSIGNABLE_GUIDE_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default assignableGuidesReducer;
