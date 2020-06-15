import { FILTER_COMPANY_FROM_LIST } from '../actions/types';

const INITIAL_STATE = {
  id: '__ALL__'
};

const companyReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FILTER_COMPANY_FROM_LIST:
      return {
        ...state,
        id: payload
      };
    default:
      return state;
  }
};

export default companyReducer;