import { SELECT_MODULE } from '../actions/types';

function selectedModuleReducer(state = '', { type, payload }) {
  switch (type) {
    case SELECT_MODULE:
      return payload;
    default:
      return state;
  }
}

export default selectedModuleReducer;
