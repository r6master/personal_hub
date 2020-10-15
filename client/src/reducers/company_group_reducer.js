import {
  FETCH_COMPANY_GROUP_REQUEST,
  FETCH_COMPANY_GROUP_SUCCESS,
  FETCH_COMPANY_GROUP_FAIL,
  CHANGE_COMPANY_GROUP_LEVEL,
} from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  error: null,
  company_id: null,
};

function companyGroupReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_COMPANY_GROUP_REQUEST:
      return {
        ...state,
        is_fetching: payload,
        data: [],
        error: null,
        company_id: null,
      };
    case FETCH_COMPANY_GROUP_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.data,
        company_id: payload.id,
        error: null,
      };
    case FETCH_COMPANY_GROUP_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        company_id: null,
        error: payload,
      };
    case CHANGE_COMPANY_GROUP_LEVEL:
      if (payload === state.data.length) {
        return {
          ...state,
          data: state.data,
        };
      }
      if (payload < state.data.length) {
        return {
          ...state,
          data: state.data.slice(0, payload),
        };
      } else {
        const new_levels = Array.from(Array(payload - state.data.length)).map(
          (_x, index) => ({
            company_id: state.company_id,
            name: '',
            level: state.data.length + index + 1,
          })
        );
        return {
          ...state,
          data: [...state.data, ...new_levels],
        };
      }
    default:
      return state;
  }
}

export default companyGroupReducer;
