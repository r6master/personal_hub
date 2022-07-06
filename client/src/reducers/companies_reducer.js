import {
  SET_COMPANIES,
  RESET_COMPANIES,
} from "../actions/types";

const INITIAL_STATE = {
  companies: [],
};

const companiesReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case SET_COMPANIES:
      return {
        ...state,
        companies: payload,
      };
    case RESET_COMPANIES:
      return {
        ...state,
        companies: [],
      };
    default:
      return state;
  }
};

export default companiesReducer;
