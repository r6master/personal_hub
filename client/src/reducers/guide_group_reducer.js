import { 
  FETCH_GUIDE_GROUP_REQUEST, 
  FETCH_GUIDE_GROUP_SUCCESS, 
  FETCH_GUIDE_GROUP_FAIL, 
  CHANGE_GUIDE_GROUP, 
  RESET_GUIDE_GROUP,
 } from '../actions/types';

const INITIAL_STATE = {
  data: [],
  path: [],
  is_fetching: null,
  error_msg: null
};

function guideGroupReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_GUIDE_GROUP_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_GUIDE_GROUP_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload,
        error_msg: null
      };
    case FETCH_GUIDE_GROUP_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        error_msg: payload
      };
    case CHANGE_GUIDE_GROUP:
      return {
        ...state,
        data: payload
      };
    case RESET_GUIDE_GROUP:
      return {
        ...state,
        data: []
      };
    default:
      return state;
  }
};

export default guideGroupReducer;