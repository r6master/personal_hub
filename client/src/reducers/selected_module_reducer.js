import { SELECT_MODULE } from '../actions/types';

const INITIAL_STATE = {
  name: '',
  id: null,
};

function selectedModuleReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case SELECT_MODULE:
      return {
        name: payload.name,
        id: payload.id,
      };
    default:
      return state;
  }
}

export default selectedModuleReducer;
