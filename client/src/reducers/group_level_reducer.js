import {
  RESET_SELECTED_GROUP_LEVEL_ITEM,
  SET_GROUP_LEVEL_ITEM,
  RESET_LEVEL_DATA,
  FETCH_GROUP_LEVEL_DATA_REQUEST,
  FETCH_GROUP_LEVEL_DATA_SUCCESS,
  FETCH_GROUP_LEVEL_DATA_FAIL
} from '../actions/types';

const INITIAL_STATE = {
  level_1_data: [],
  level_2_data: [],
  level_3_data: [],
  level_4_data: [],
  selected_group_level_item: {},
  is_fetching_level_1_data: false,
  is_fetching_level_2_data: false,
  is_fetching_level_3_data: false,
  is_fetching_level_4_data: false,
  error_msg: null
};

function groupLevelReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_GROUP_LEVEL_DATA_REQUEST:
      return {
        ...state,
        [`is_fetching_level_${payload.level}_data`]: payload.fetching
      };
    case FETCH_GROUP_LEVEL_DATA_SUCCESS:
      return {
        ...state,
        [`is_fetching_level_${payload.level}_data`]: false,
        [`level_${payload.level}_data`]: payload.data,
        error_msg: null
      };
    case FETCH_GROUP_LEVEL_DATA_FAIL:
      return {
        ...state,
        [`is_fetching_level_${payload.level}_data`]: false,
        error_msg: payload.err
      };
    case SET_GROUP_LEVEL_ITEM:
      return {
        ...state,
        selected_group_level_item: payload
      };
    case RESET_SELECTED_GROUP_LEVEL_ITEM:
      return {
        ...state,
        selected_group_level_item: {}
      };
    case RESET_LEVEL_DATA:
      return {
        ...state,
        [`level_${payload}_data`]: []
      };
    default:
      return state;
  }
}

export default groupLevelReducer;