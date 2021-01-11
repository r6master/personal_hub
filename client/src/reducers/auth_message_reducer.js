import { USER_LOGIN_FAIL, USER_SIGNUP_FAIL } from '../actions/types';

const INITIAL_STATE = {
  message: '',
  status: ''
};

const authMessageReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case USER_LOGIN_FAIL:
      return {
        ...state,
        message: payload,
        status: 401
      };
    case USER_SIGNUP_FAIL:
      return {
        ...state,
        message: payload,
        status: 422
      };
    default:
      return state;
  }
};

export default authMessageReducer;