import {
  FETCH_MENU_REQUEST,
  FETCH_MENU_SUCCESS,
  FETCH_MENU_FAIL,
} from '../actions/types';

const INITIAL_STATE = {
  buttons: [],
  data: [],
  is_fetching: false,
  error_msg: null,
};

const menuReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_MENU_REQUEST:
      return {
        ...state,
        is_fetching: payload,
      };
    case FETCH_MENU_SUCCESS:
      return {
        ...state,
        buttons: payload.buttons,
        data: payload.list,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_MENU_FAIL:
      return {
        ...state,
        buttons: [],
        data: [],
        is_fetching: false,
        error_msg: payload,
      };
    default:
      return state;
  }
};

export default menuReducer;
