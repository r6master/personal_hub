import { SET_ACTIVE_STEP_PANEL_KEY, SET_ACTIVE_TASK_PANEL_KEY, COLLAPSE_ALL_PANELS, EXPAND_ALL_PANELS, RESET_STEPS_DATA } from '../actions/types';

const INITIAL_STATE = {
  steps: ['1'],
  tasks: [],
}

function activePanelReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case SET_ACTIVE_STEP_PANEL_KEY:
      return {
        ...state,
        steps: payload
      };
    case SET_ACTIVE_TASK_PANEL_KEY:
      return {
        ...state,
        tasks: payload
      };
    case COLLAPSE_ALL_PANELS:
      return {
        ...state,
        steps: payload,
        tasks: payload
      };
    case EXPAND_ALL_PANELS:
      return {
        ...state,
        steps: payload.steps,
        tasks: payload.tasks
      };
    case RESET_STEPS_DATA:
      return INITIAL_STATE;
    default:
      return state;
  };
};

export default activePanelReducer;