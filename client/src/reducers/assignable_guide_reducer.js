import {
  FETCH_ASSIGNABLE_GUIDE_DATA_REQUEST,
  FETCH_ASSIGNABLE_GUIDE_DATA_SUCCESS,
  FETCH_ASSIGNABLE_GUIDE_DATA_FAIL,
  RESET_ASSIGNABLE_GUIDE_DATA,
} from '../actions/types';

const INITIAL_STATE = {
  data: {},
  is_fetching: false,
  error_msg: null,
};

function assignableGuideReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_ASSIGNABLE_GUIDE_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_ASSIGNABLE_GUIDE_DATA_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_ASSIGNABLE_GUIDE_DATA_FAIL:
      return {
        ...state,
        data: {},
        is_fetching: false,
        error_msg: payload,
      };
    case RESET_ASSIGNABLE_GUIDE_DATA:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default assignableGuideReducer;
