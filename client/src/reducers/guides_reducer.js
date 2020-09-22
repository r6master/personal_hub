import {
  FETCH_GUIDE_LIST_REQUEST,
  FETCH_GUIDE_LIST_SUCCESS,
  FETCH_GUIDE_LIST_FAIL,
  DELETE_GUIDE,
  RESET_DELETE_GUIDE,
  RESET_GUIDE_LIST,
} from '../actions/types';

const INITIAL_STATE = {
  is_deleted: false,
  is_fetching: false,
  data: [],
  error_msg: null,
};

function guidesReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_GUIDE_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_GUIDE_LIST_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.results,
        error_msg: null,
      };
    case FETCH_GUIDE_LIST_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload,
      };
    case DELETE_GUIDE:
      return {
        ...state,
        data: state.data.filter((guide) => guide.id !== payload),
        is_deleted: true,
      };
    case RESET_DELETE_GUIDE:
      return {
        ...state,
        is_deleted: false,
      };
    case RESET_GUIDE_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default guidesReducer;
