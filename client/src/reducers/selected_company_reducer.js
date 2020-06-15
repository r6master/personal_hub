import { SELECT_COMPANY_FROM_LIST } from '../actions/types';

const selectedCompanyReducer = (state = '__ALL__', { type, payload }) => {
  switch (type) {
    case SELECT_COMPANY_FROM_LIST:
      return payload;
    default:
      return state;
  }
};

export default selectedCompanyReducer;