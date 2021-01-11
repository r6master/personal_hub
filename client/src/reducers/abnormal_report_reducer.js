import { FETCH_ABNORMAL_REPORT, RESET_ABNORMAL_REPORT } from '../actions/types';

const INITIAL_STATE = {
  data: {},
};

function abnormalReportReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_ABNORMAL_REPORT:
      return {
        ...state,
        data: payload,
      };
    case RESET_ABNORMAL_REPORT:
      return INITIAL_STATE;
    default:
      return state;
  }
}

export default abnormalReportReducer;
