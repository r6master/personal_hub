import { FETCH_COMPANY_GROUP_REQUEST, FETCH_COMPANY_GROUP_SUCCESS, FETCH_COMPANY_GROUP_FAIL } from '../actions/types';

const INITIAL_STATE = {
  is_fetching: false,
  data: [],
  error: null,
  company_id: null
};

function companyGroupReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_COMPANY_GROUP_REQUEST:
      return {
        ...state,
        is_fetching: payload,
        data: [],
        company_id: null,
        error: null
      };
    case FETCH_COMPANY_GROUP_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        data: payload.data,
        company_id: payload.id,
        error: null
      };
    case FETCH_COMPANY_GROUP_FAIL:
      return {
        ...state,
        is_fetching: false,
        data: [],
        company_id: null,
        error: payload
      };
    default:
      return state;
  }
}

export default companyGroupReducer;