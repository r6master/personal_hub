import {
  ADD_GROUP,
  DELETE_GROUP,
  FETCH_GROUP_LEVEL_DATA_REQUEST,
  FETCH_GROUP_LEVEL_DATA_SUCCESS,
  FETCH_GROUP_LEVEL_DATA_FAIL,
  RESET_SELECTED_GROUP_LEVEL_ITEM,
  RESET_GROUP_LEVEL_DATA,
  SET_GROUP_LEVEL_ITEM,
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
  error_msg: null,
};

function groupLevelReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_GROUP_LEVEL_DATA_REQUEST:
      return {
        ...state,
        [`is_fetching_level_${payload.level}_data`]: payload.fetching,
      };
    case FETCH_GROUP_LEVEL_DATA_SUCCESS:
      return {
        ...state,
        [`is_fetching_level_${payload.level}_data`]: false,
        [`level_${payload.level}_data`]: payload.data,
        error_msg: null,
      };
    case FETCH_GROUP_LEVEL_DATA_FAIL:
      return {
        ...state,
        [`is_fetching_level_${payload.level}_data`]: false,
        error_msg: payload.err,
      };
    case SET_GROUP_LEVEL_ITEM:
      return {
        ...state,
        selected_group_level_item: payload,
      };
    case RESET_SELECTED_GROUP_LEVEL_ITEM:
      return {
        ...state,
        selected_group_level_item: {},
      };
    case RESET_GROUP_LEVEL_DATA:
      const newStateObj = payload
        .map(n => ({ [`level_${n}_data`]: [] }))
        .reduce((acc, curr) => ({ ...acc, ...curr }), {});
      return {
        ...state,
        ...newStateObj,
      };
    case ADD_GROUP:
      return {
        ...state,
        [`level_${payload.level}_data`]: [
          ...state[`level_${payload.level}_data`],
          payload.data,
        ],
      };
    case DELETE_GROUP:
      return {
        ...state,
        [`level_${payload.level}_data`]: state[
          `level_${payload.level}_data`
        ].filter(data => data.id !== payload.id),
      };
    default:
      return state;
  }
}

export default groupLevelReducer;
