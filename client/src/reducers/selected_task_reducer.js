import { SELECT_TASK } from '../actions/types';

const INITIAL_STATE = {
  stepSequence: '',
  taskSequence: '',
  index: ''
};

function selectedTaskReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case SELECT_TASK:
      return {
        ...state,
        stepSequence: payload.stepSequence,
        taskSequence: payload.taskSequence,
        index: payload.index
      };
    default:
      return state;
  };
};

export default selectedTaskReducer;