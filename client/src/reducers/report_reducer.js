import { FETCH_REPORT_DATA_SUCCESS, RESET_REPORT_DATA } from '../actions/types';

const INITIAL_STATE = {
  data: {},
};

function reportReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_REPORT_DATA_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.reports.find(({ report_id }) => report_id === payload.id),
        error_msg: null,
      };
    case RESET_REPORT_DATA:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default reportReducer;
