import {
  FETCH_COMPANY_LIST_REQUEST,
  FETCH_COMPANY_LIST_SUCCESS,
  FETCH_COMPANY_LIST_FAIL,
  RESET_COMPANY_LIST,
  SET_COMPANY_ID,
  RESET_COMPANY_ID,
  ADD_COMPANY_LIST
} from "../actions/types";

const INITIAL_STATE = {
  data: [],
  selected_company_id: "",
  is_fetching: false,
  error_msg: null,
};

const companiesReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_COMPANY_LIST_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_COMPANY_LIST_SUCCESS:
      return {
        ...state,
        data: payload,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_COMPANY_LIST_FAIL:
      return {
        ...state,
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    case RESET_COMPANY_LIST:
      return INITIAL_STATE;

    case ADD_COMPANY_LIST:
      let resultData = state.data;
      resultData.push(payload);
      return {
        ...state,
        data: resultData,
      };

    case SET_COMPANY_ID:
      return {
        ...state,
        selected_company_id: payload,
      };
    case RESET_COMPANY_ID:
      return {
        ...state,
        selected_company_id: "",
      };
    default:
      return state;
  }
};

export default companiesReducer;
