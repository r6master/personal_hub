import { FILTER_COMPANY_FROM_LIST, RESET_COMPANY_LIST } from '../actions/types';

const filteredCompanyReducer = (state = '__ALL__', { type, payload }) => {
  switch (type) {
    case FILTER_COMPANY_FROM_LIST:
      return payload;
    case RESET_COMPANY_LIST:
      return '__ALL__';
    default:
      return state;
  }
};

export default filteredCompanyReducer;