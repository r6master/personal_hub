import {
  FETCH_RELATED_ARC_REQUEST,
  FETCH_RELATED_ARC_SUCCESS,
  FETCH_RELATED_ARC_FAIL,
  RESET_RELATED_ARC,
} from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  error_msg: null,
};

function relatedArcReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_RELATED_ARC_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_RELATED_ARC_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null,
      };
    case FETCH_RELATED_ARC_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload,
      };
    case RESET_RELATED_ARC:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default relatedArcReducer;
