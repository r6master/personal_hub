import {
  FETCH_JOB_DATA_REQUEST,
  FETCH_JOB_DATA_SUCCESS,
  FETCH_JOB_DATA_FAIL,
  RESET_JOB_DATA,
  CHANGE_JOB_INPUT,
  CHANGE_WARNING_INPUT,
  CHANGE_JOB_ATTACH,
  CHANGE_WARNING_ATTACH,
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
  SORT_STEPS,
  SELECT_TOOLS,
  DELETE_TOOLS,
  CHANGE_TOOLS_INPUT
} from '../actions/types';

const INITIAL_STATE = {
  data: {
    attach: [],
    description: '',
    privacy_level: 'PUBLIC',
    selected_tools: [],
    steps: [],
    report_type: null,
    title: '',
    type: 'GUIDE',
    warning: {
      title: '',
      description: '',
      attach: []
    }
  },
  is_fetching: false,
  is_modifying_job: false,
  is_modifying_steps: false,
  error_msg: ''
};

const jobReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case FETCH_JOB_DATA_REQUEST:
      return {
        ...state,
        is_fetching: payload
      };
    case FETCH_JOB_DATA_SUCCESS:
      return {
        ...state,
        is_fetching: false,
        is_modifying_job: false,
        is_modifying_steps: false,
        data: payload,
        error_msg: ''
      };
    case FETCH_JOB_DATA_FAIL:
      return {
        ...state,
        is_fetching: false,
        is_modifying_job: false,
        is_modifying_steps: false,
        data: {},
        error_msg: payload
      };
    case RESET_JOB_DATA:
      return INITIAL_STATE;
    case CHANGE_JOB_INPUT:
      return {
        ...state,
        data: {
          ...state.data,
          [payload.type]: payload.value
        },
        is_modifying_job: true
      };
    case CHANGE_WARNING_INPUT:
      return {
        ...state,
        data: {
          ...state.data,
          warning: {
            ...state.data.warning,
            [payload.type]: payload.value
          }
        },
        is_modifying_job: true
      };
    case CHANGE_JOB_ATTACH:
      return {
        ...state,
        data: {
          ...state.data,
          [payload.type === 'VIEW' ? 'newGuideAttachments' : 'attach']: payload.fileList
        },
        is_modifying_job: true
      };
    case CHANGE_WARNING_ATTACH:
      return {
        ...state,
        data: {
          ...state.data,
          warning: {
            ...state.data.warning,
            [payload.type === 'VIEW' ? 'newWarningAttachments' : 'attach']: payload.fileList
          }
        },
        is_modifying_job: true
      };
    case ADD_STEP:
      return {
        ...state,
        data: {
          ...state.data,
          steps: [
            ...state.data.steps.slice(0, payload + 1),
            {
              attach: [],
              description: '',
              expected_time: 0,
              hasAttachments: false,
              hasExpectedTime: false,
              newAttach: [],
              sequence: payload + 2,
              title: '',
              tasks: []
            },
            ...state.data.steps.map(step => ({ ...step, sequence: step.sequence + 1 })).slice(payload + 1)
          ]
        },
        is_modifying_steps: true
      };
    case DELETE_STEP:
      return {
        ...state,
        data: {
          ...state.data,
          steps: [
            ...state.data.steps.slice(0, payload),
            ...state.data.steps.map(step => ({ ...step, sequence: step.sequence - 1 })).slice(payload + 1)
          ]
        },
        is_modifying_steps: true
      };
    case ADD_TASK:
      return {
        ...state,
        data: {
          ...state.data,
          steps: state.data.steps.map(step => step.sequence === payload.stepSequence
            ? {
              ...step,
              tasks: [
                ...step.tasks.slice(0, payload.taskSequence),
                {
                  actions: [],
                  attach: [],
                  description: '',
                  newAttach: [],
                  sequence: payload.taskSequence + 1,
                  title: '',
                  type: 'NONE'
                },
                ...step.tasks.map(task => ({ ...task, sequence: task.sequence + 1 })).slice(payload.taskSequence)
              ]
            }
            : step)
        },
        is_modifying_steps: true
      };
    case DELETE_TASK:
      return {
        data: {
          ...state.data,
          steps: state.data.steps.map(step => step.sequence === payload.stepSequence
            ? {
              ...step,
              tasks: [
                ...step.tasks.slice(0, payload.taskIndex),
                ...step.tasks.map(task => ({ ...task, sequence: task.sequence - 1 })).slice(payload.taskIndex + 1)
              ]
            }
            : step)
        },
        is_modifying_steps: true
      };
    case ADD_ACTION:
      return {
        ...state,
        data: {
          ...state.data,
          steps: state.data.steps.map(step => step.sequence === payload.stepSequence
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
            : step)
        },
        is_modifying_steps: true
      };
    case DELETE_ACTION:
      return {
        ...state,
        data: {
          ...state.data,
          steps: state.data.steps.map(step => step.sequence === payload.stepSequence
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
            : step)
        },
        is_modifying_steps: true
      };
    case CHANGE_STEP_ATTACH:
      return {
        ...state,
        data: {
          ...state.data,
          steps: state.data.steps.map(step => step.sequence === payload.sequence
            ? {
              ...step,
              [payload.type === 'VIEW' ? 'newAttach' : 'attach']: payload.fileList
            }
            : step)
        },
        is_modifying_steps: true
      };
    case CHANGE_STEP_INPUT:
      return {
        ...state,
        data: {
          ...state.data,
          steps: state.data.steps.map(step => step.sequence === payload.sequence
            ? {
              ...step,
              [payload.type]: payload.value
            }
            : step)
        },
        is_modifying_steps: true
      };
    case CHANGE_TASK_ATTACH:
      return {
        ...state,
        data: {
          ...state.data,
          steps: state.data.steps.map(step => step.sequence === payload.stepSequence
            ? {
              ...step,
              tasks: step.tasks.map(task => task.sequence === payload.taskSequence
                ? {
                  ...task,
                  [payload.type === 'VIEW' ? 'newAttach' : 'attach']: payload.fileList
                }
                : task)
            }
            : step)
        },
        is_modifying_steps: true
      };
    case CHANGE_TASK_INPUT:
      return {
        ...state,
        data: {
          ...state.data,
          steps: state.data.steps.map(step => step.sequence === payload.stepSequence
            ? {
              ...step,
              tasks: [...step.tasks].map(task => task.sequence === payload.taskSequence
                ? {
                  ...task,
                  [payload.type]: payload.value
                }
                : task)
            }
            : step)
        },
        is_modifying_steps: true
      };
    case CHANGE_ACTION_INPUT:
      return {
        ...state,
        data: {
          ...state.data,
          steps: state.data.steps.map(step => step.sequence === payload.stepSequence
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
            : step)
        },
        is_modifying_steps: true
      };
    case SORT_STEPS:
      return {
        ...state,
        data: {
          ...state.data,
          steps: payload
        },
        is_modifying_steps: true
      };
    case SELECT_TOOLS:
      return {
        ...state,
        data: {
          ...state.data,
          selected_tools: [
            ...state.data.selected_tools,
            payload
          ]
        },
        is_modifying_job: true
      };
    case DELETE_TOOLS:
      return {
        ...state,
        data: {
          ...state.data,
          selected_tools: state.data.selected_tools.filter((_x, i) => i !== payload)
        },
        is_modifying_job: true
      };
    case CHANGE_TOOLS_INPUT:
      return {
        ...state,
        data: {
          ...state.data,
          selected_tools: state.data.selected_tools.map((tool, i) => i === payload.index
            ? {
              ...tool,
              title: payload.value
            }
            : tool)
        },
        is_modifying_job: true
      };
    default:
      return state;
  }
};

export default jobReducer;