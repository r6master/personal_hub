import { SELECT_STEP } from '../actions/types';

const INITIAL_STATE = {
  sequence: '',
  index: ''
};

function selectedStepReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case SELECT_STEP:
      return {
        ...state,
        sequence: payload.sequence,
        index: payload.index
      }
    default:
      return state;
  }
};

export default selectedStepReducer;