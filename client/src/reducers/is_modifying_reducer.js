import { MODIFY_GUIDE,SAVE_MODIFY_GUIDE, CANCEL_MODIFY_GUIDE } from '../actions/types';

const isModifyingReducer = (state = false, { type, payload }) => {
  switch (type) {
    case MODIFY_GUIDE:
      return payload;
    case SAVE_MODIFY_GUIDE:
      return payload;
    case CANCEL_MODIFY_GUIDE:
      return payload;
    default:
      return state;
  }
};

export default isModifyingReducer;