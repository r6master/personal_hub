import { SELECT_TASK } from '../actions/types';

const INITIAL_STATE = {
  sequence: '',
  index: ''
};

function selectedTaskReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case SELECT_TASK:
      return {
        ...state,
        sequence: payload.sequence,
        index: payload.index
      };
    default:
      return state;
  };
};

export default selectedTaskReducer;