import { FETCH_FILE_LIST_REQUEST, FETCH_FILE_LIST_SUCCESS, FETCH_FILE_LIST_FAIL } from '../actions/types';

const SCENARIO_TYPE_ID = '651dfce3-7412-4982-b4de-0fcf27036609';
const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  type_id: SCENARIO_TYPE_ID,
  error_msg: ''
};

const fileListReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_FILE_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
        data: [],
        type_id: SCENARIO_TYPE_ID,
        errMsg: ''
      };
    case FETCH_FILE_LIST_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.data,
        type_id: payload.type_id,
        error_msg: ''
      };
    case FETCH_FILE_LIST_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        type_id: SCENARIO_TYPE_ID,
        error_msg: payload
      };
    default:
      return state;
  }
};

export default fileListReducer;