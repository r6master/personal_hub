import {
  FETCH_RESOURCE_LIST_REQUEST,
  FETCH_RESOURCE_LIST_SUCCESS,
  FETCH_RESOURCE_LIST_FAIL,
  ADD_RESOURCE,
  RESET_ADD_RESOURCE,
  DELETE_RESOURCE,
  RESET_DELETE_RESOURCE,
  UPDATE_RESOURCE,
  RESET_UPDATE_RESOURCE,
  RESET_RESOURCE_LIST,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_added: false,
  is_deleted: false,
  is_fetching: false,
  is_updated: false,
  error_msg: null,
};

function resourcesReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_RESOURCE_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_RESOURCE_LIST_SUCCESS:
      return {
        ...state,
        data: payload.results,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_RESOURCE_LIST_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case ADD_RESOURCE:
      return {
        ...state,
        is_added: payload,
      };
    case RESET_ADD_RESOURCE:
      return {
        ...state,
        is_added: payload,
      };
    case UPDATE_RESOURCE:
      return {
        ...state,
        is_updated: payload,
      };
    case RESET_UPDATE_RESOURCE:
      return {
        ...state,
        is_updated: payload,
      };
    case DELETE_RESOURCE:
      return {
        ...state,
        data: state.data.filter(resource => resource.id !== payload),
        is_deleted: true,
      };
    case RESET_DELETE_RESOURCE:
      return {
        ...state,
        is_deleted: payload,
      };
    case RESET_RESOURCE_LIST:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default resourcesReducer;
