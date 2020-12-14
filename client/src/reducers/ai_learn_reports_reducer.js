import {
  FETCH_AI_LEARN_REPORTS_REQUEST,
  FETCH_AI_LEARN_REPORTS_SUCCESS,
  FETCH_AI_LEARN_REPORTS_FAIL,
  RESET_AI_LEARN_REPORTS,
  ADD_GUIDE_AI_LEARN,
  REMOVE_GUIDE_AI_LEARN,
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  is_fetching: false,
  error_msg: null,
};

const aiLearnReports = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_AI_LEARN_REPORTS_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_AI_LEARN_REPORTS_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_AI_LEARN_REPORTS_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case ADD_GUIDE_AI_LEARN:
      return {
        ...state,
        data: state.data.map(guide =>
          guide.id === payload.id
            ? {
                ...guide,
                first_name: payload.first_name,
                last_name: payload.last_name,
                profile_url: payload.profile_url,
                time_learn: payload.time_learn,
              }
            : guide
        ),
      };
    case REMOVE_GUIDE_AI_LEARN:
      return {
        ...state,
        data: state.data.filter(({ id }) => id !== payload),
      };
    case RESET_AI_LEARN_REPORTS:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default aiLearnReports;
