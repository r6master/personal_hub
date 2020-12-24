import {
  FETCH_MENU_REQUEST,
  FETCH_MENU_SUCCESS,
  FETCH_MENU_FAIL,
} from '../actions/types';

const INITIAL_STATE = {
  buttons: [],
  level1Menus: [],
  level2Menus: [],
  level3Menus: [],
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
        level1Menus: payload.level_1_menus,
        level2Menus: payload.level_2_menus,
        level3Menus: payload.level_3_menus,
        is_fetching: false,
        error_msg: null,
      };
    case FETCH_MENU_FAIL:
      return {
        ...state,
        buttons: [],
        level1Menus: [],
        level2Menus: [],
        level3Menus: [],
        is_fetching: false,
        error_msg: payload,
      };
    default:
      return state;
  }
};

export default menuReducer;
