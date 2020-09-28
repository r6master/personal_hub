import {
  FILTER_COMPANY_FROM_LIST,
  RESET_COMPANY_FILTER,
} from '../actions/types';

const filteredCompanyReducer = (state = null, { type, payload }) => {
  switch (type) {
    case FILTER_COMPANY_FROM_LIST:
      return payload;
    case RESET_COMPANY_FILTER:
      return payload;
    default:
      return state;
  }
};

export default filteredCompanyReducer;
