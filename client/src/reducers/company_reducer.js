import { SELECT_COMPANY_FROM_LIST } from '../actions/types';

const INITIAL_STATE = {
  id: null
};

const companyReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case SELECT_COMPANY_FROM_LIST:
      return {
        ...state,
        id: payload
      };
    default:
      return state;
  }
};

export default companyReducer;