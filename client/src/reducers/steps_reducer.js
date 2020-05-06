import {
  FETCH_STEPS_DATA_SUCCESS,
  RESET_STEPS_DATA,
  ADD_STEP,
  DELETE_STEP,
  ADD_TASK,
  DELETE_TASK,
  ADD_ACTION,
  DELETE_ACTION,
  CHANGE_STEP_ATTACH,
  CHANGE_STEP_INPUT,
  CHANGE_TASK_ATTACH,
  CHANGE_TASK_INPUT,
  CHANGE_ACTION_INPUT,
  SORT_STEPS
} from '../actions/types';

const INITIAL_STATE = {
  data: [],
  isModifying: false
};

function stepsReducer(state = INITIAL_STATE, { type, payload }) {
  switch (type) {
    case FETCH_STEPS_DATA_SUCCESS:
      return {
        ...state,
        data: payload,
        isModifying: false
      };
    case RESET_STEPS_DATA:
      return INITIAL_STATE;
    case ADD_STEP:
      return {
        ...state,
        data: [
          ...state.data.slice(0, payload + 1),
          { sequence: payload + 2, title: '', description: '', tasks: [], attach: [], newAttach: [], expected_time: 0 },
          ...state.data.map(step => ({ ...step, sequence: step.sequence + 1 })).slice(payload + 1)
        ],
        isModifying: true
      };
    case DELETE_STEP:
      return {
        ...state,
        data: [
          ...state.data.slice(0, payload),
          ...state.data.map(step => ({ ...step, sequence: step.sequence - 1 })).slice(payload + 1)
        ],
        isModifying: true
      };
    case ADD_TASK:
      return {
        ...state,
        data: state.data.map(step => step.sequence === payload.stepSequence
          ? {
            ...step,
            tasks: [
              ...step.tasks.slice(0, payload.taskSequence),
              { sequence: payload.taskSequence + 1, title: '', description: '', attach: [], newAttach: [], type: 'NONE', actions: [] },
              ...step.tasks.map(task => ({ ...task, sequence: task.sequence + 1 })).slice(payload.taskSequence)
            ]
          }
          : step),
        isModifying: true
      };
    case DELETE_TASK:
      return {
        data: state.data.map(step => step.sequence === payload.stepSequence
          ? {
            ...step,
            tasks: [
              ...step.tasks.slice(0, payload.taskIndex),
              ...step.tasks.map(task => ({ ...task, sequence: task.sequence - 1 })).slice(payload.taskIndex + 1)
            ]
          }
          : step),
        isModifying: true
      };
    case ADD_ACTION:
      return {
        ...state,
        data: state.data.map(step => step.sequence === payload.stepSequence
          ? {
            ...step,
            tasks: step.tasks.map(task => task.sequence === payload.taskSequence
              ? {
                ...task,
                actions: [
                  ...task.actions.slice(0, payload.actionIndex),
                  { taskSequence: task.sequence, title: '', description: '', sequence: payload.actionIndex + 1 },
                  ...task.actions.map(action => ({ ...action, sequence: action.sequence + 1 })).slice(payload.actionIndex)
                ],
                type: [...task.actions].length === 0 ? 'CHECK' : task.type
              } : task)
          }
          : step),
        isModifying: true
      };
    case DELETE_ACTION:
      return {
        ...state,
        data: state.data.map(step => step.sequence === payload.stepSequence
          ? {
            ...step,
            tasks: step.tasks.map(task => task.sequence === payload.taskSequence
              ? {
                ...task,
                actions: [
                  ...task.actions.slice(0, payload.actionIndex),
                  ...task.actions.map(action => ({ ...action, sequence: action.sequence - 1 })).slice(payload.actionIndex + 1)
                ],
                type: [...task.actions].length === 1 ? 'NONE' : task.type
              } : task)
          }
          : step),
        isModifying: true
      };
    case CHANGE_STEP_ATTACH:
      if (payload.type === 'VIEW') {
        return {
          ...state,
          data: state.data.map(step => step.sequence === payload.sequence
            ? {
              ...step,
              attach: payload.fileList
            }
            : step),
          isModifying: true
        };
      } else {
        return {
          ...state,
          data: state.data.map(step => step.sequence === payload.sequence
            ? {
              ...step,
              newAttach: payload.fileList
            }
            : step),
          isModifying: true
        };
      }
    case CHANGE_STEP_INPUT:
      return {
        ...state,
        data: state.data.map(step => step.sequence === payload.sequence
          ? {
            ...step,
            [payload.type]: payload.value
          }
          : step),
        isModifying: true
      };
    case CHANGE_TASK_ATTACH:
      if (payload.type === 'VIEW') {
        return {
          ...state,
          data: state.data.map(step => step.sequence === payload.stepSequence
            ? {
              ...step,
              tasks: step.tasks.map(task => task.sequence === payload.taskSequence
                ? {
                  ...task,
                  attach: payload.fileList
                }
                : task)
            }
            : step),
          isModifying: true
        }
      } else {
        return {
          ...state,
          data: state.data.map(step => step.sequence === payload.stepSequence
            ? {
              ...step,
              tasks: step.tasks.map(task => task.sequence === payload.taskSequence
                ? {
                  ...task,
                  newAttach: payload.fileList
                }
                : task)
            }
            : step),
          isModifying: true
        }
      }
    case CHANGE_TASK_INPUT:
      return {
        ...state,
        data: state.data.map(step => step.sequence === payload.stepSequence
          ? {
            ...step,
            tasks: [...step.tasks].map(task => task.sequence === payload.taskSequence
              ? {
                ...task,
                [payload.type]: payload.value
              }
              : task)
          }
          : step),
        isModifying: true
      };
    case CHANGE_ACTION_INPUT:
      return {
        ...state,
        data: state.data.map(step => step.sequence === payload.stepSequence
          ? {
            ...step,
            tasks: [...step.tasks].map(task => task.sequence === payload.taskSequence
              ? {
                ...task,
                actions: [...task.actions].map(action => action.sequence === payload.actionSequence
                  ? {
                    ...action,
                    title: payload.value
                  }
                  : action)
              }
              : task)
          }
          : step),
        isModifying: true
      };
    case SORT_STEPS:
      return {
        ...state,
        data: payload,
        isModifying: true
      };
    default:
      return state;
  };
};

export default stepsReducer;