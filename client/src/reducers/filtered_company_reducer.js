import { FILTER_COMPANY_FROM_LIST, RESET_COMPANY_LIST } from '../actions/types';

const filteredCompanyReducer = (state = 1, { type, payload }) => {
  switch (type) {
    case FILTER_COMPANY_FROM_LIST:
      return payload;
    case RESET_COMPANY_LIST:
      return 1;
    default:
      return state;
  }
};

export default filteredCompanyReducer;