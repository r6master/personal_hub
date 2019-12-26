import { FETCH_GROUP_LEVEL_1_DATA, FETCH_GROUP_LEVEL_2_DATA, FETCH_GROUP_LEVEL_3_DATA, FETCH_GROUP_LEVEL_4_DATA } from '../actions/types';

const INITIAL_STATE = {
  level_1_data: [],
  level_2_data: [],
  level_3_data: [],
  level_4_data: []
};

function groupLevelReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_GROUP_LEVEL_1_DATA:
      return {
        ...state,
        level_1_data: payload
      };
    case FETCH_GROUP_LEVEL_2_DATA:
      return {
        ...state,
        level_2_data: payload
      };
    case FETCH_GROUP_LEVEL_3_DATA:
      return {
        ...state,
        level_3_data: payload
      };
    case FETCH_GROUP_LEVEL_4_DATA:
      return {
        ...state,
        level_4_data: payload
      };
    default:
      return state;
  }
}

export default groupLevelReducer;