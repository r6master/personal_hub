import {
    SET_PLNAS,
    RESET_PLANS,
  } from '../actions/types';
  
  const INITIAL_STATE = {
    plans: [],
  };
  
  const companyReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
      case SET_PLNAS:
        return {
          ...state,
          plans: payload
        };
      case RESET_PLANS:
        return {
            ...state,
            plans:[]
        };
      default:
        return state;
    }
  };
  
  export default companyReducer;