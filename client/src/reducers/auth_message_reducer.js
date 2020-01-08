import { USER_LOGIN_FAIL, USER_SIGNUP_FAIL, RESET_AUTH_MESSAGE } from '../actions/types';

const INITIAL_STATE = {
  email: '',
  password: '',
  status: ''
};

const authMessageReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case USER_LOGIN_FAIL:
      if (payload === 'Email is incorrect') {
        return {
          ...state,
          email: payload,
          password: '',
          status: 401
        };
      }
      return {
        ...state,
        email: '',
        password: payload,
        status: 401
      };
    case USER_SIGNUP_FAIL:
      console.log(payload);
      return {
        ...state,
        message: payload,
        status: 422
      };
    case RESET_AUTH_MESSAGE:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default authMessageReducer;