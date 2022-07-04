import {
    FETCH_GUIDE_DATA_REQUEST,
    FETCH_GUIDE_DATA_SUCCESS,
    FETCH_GUIDE_DATA_FAIL,
    RESET_GUIDE_DATA,
    CHANGE_GUIDE_INPUT,
    CHANGE_WARNING_INPUT,
    ADD_GUIDE_ATTACH,
    ADD_GUIDE_ATTACH_FROM_SERVER,
    DELETE_GUIDE_ATTACH,
    ADD_WARNING_ATTACH,
    ADD_WARNING_ATTACH_FROM_SERVER,
    DELETE_WARNING_ATTACH,
    ADD_STEP,
    DELETE_STEP,
    ADD_TASK,
    DELETE_TASK,
    ADD_ACTION,
    DELETE_ACTION,
    ADD_STEP_ATTACH,
    ADD_STEP_ATTACH_FROM_SERVER,
    ADD_GUIDE_TO_STEP,
    DELETE_ALL_STEP_ATTACH,
    DELETE_STEP_ATTACH,
    DELETE_STEP_GUIDE_UPLOAD,
    CHANGE_STEP_INPUT,
    ADD_TASK_ATTACH,
    ADD_TASK_ATTACH_FROM_SERVER,
    ADD_GUIDE_TO_TASK,
    DELETE_ALL_TASK_ATTACH,
    DELETE_TASK_ATTACH,
    DELETE_TASK_GUIDE_UPLOAD,
    CHANGE_TASK_INPUT,
    CHANGE_ACTION_INPUT,
    SORT_STEPS,
    SELECT_TOOLS,
    DELETE_TOOLS,
    CHANGE_TOOLS_INPUT,
    SET_DEFAULT_GUIDE_PRIVACY_LEVEL,
    CHANGE_GUIDE_ATTACH_TITLE,
    CHANGE_WARNING_ATTACH_TITLE,
    CHANGE_STEP_ATTACH_TITLE,
    CHANGE_TASK_ATTACH_TITLE,
    LIKE_ARC_REQUEST,
    LIKE_ARC_SUCCESS,
    UNLIKE_ARC_REQUEST,
    UNLIKE_ARC_SUCCESS,
} from '../actions/types';
import { getLocalTime } from '../utils/getLocalTime';

const INITIAL_STATE = {
    data: {
        attaches: [],
        description: '',
        privacy_level: '',
        is_liked: null,
        report_type: null,
        like_count: null,
        download_count: null,
        comment_count: null,
        steps: [
            {
                attaches: [],
                description: '',
                expected_time: null,
                has_attachments: false,
                has_expected_time: false,
                sequence: 1,
                title: '',
                tasks: [],
            },
        ],
        title: '',
        tools: [],
        type: 'PROCEDURE',
        warning: {
            title: '',
            description: '',
            attaches: [],
        },
    },
    is_fetching: false,
    is_modifying_guide: false,
    is_modifying_steps: false,
    error_msg: '',
};

const guideReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_GUIDE_DATA_REQUEST:
            return {
                ...state,
                is_fetching: payload,
            };
        case FETCH_GUIDE_DATA_SUCCESS:
            let time_updated_full_date;
            const { fullDate: time_created_full_date } = getLocalTime(payload.time_created);
            if (payload.time_updated) {
                time_updated_full_date = getLocalTime(payload.time_updated).fullDate;
            } else {
                time_updated_full_date = 'N/A';
            }
            return {
                ...state,
                is_fetching: false,
                is_modifying_guide: false,
                is_modifying_steps: false,
                data: {
                    ...payload,
                    time_created: time_created_full_date,
                    time_updated: time_updated_full_date,
                },
                error_msg: '',
            };
        case FETCH_GUIDE_DATA_FAIL:
            return {
                ...state,
                is_fetching: false,
                is_modifying_guide: false,
                is_modifying_steps: false,
                data: {},
                error_msg: payload,
            };
        case RESET_GUIDE_DATA:
            return INITIAL_STATE;
        case CHANGE_GUIDE_INPUT:
            console.log(payload);
            return {
                ...state,
                data: {
                    ...state.data,
                    [payload.type]: payload.value,
                },
                is_modifying_guide: true,
            };
        case CHANGE_WARNING_INPUT:
            return {
                ...state,
                data: {
                    ...state.data,
                    warning: {
                        ...state.data.warning,
                        [payload.type]: payload.value,
                    },
                },
                is_modifying_guide: true,
            };
        case ADD_GUIDE_ATTACH:
            return {
                ...state,
                data: {
                    ...state.data,
                    attaches: [
                        ...state.data.attaches,
                        {
                            originFileObj: payload,
                            size: payload.file.size,
                            title: payload.file.name,
                            type: payload.file.type,
                            // uid: payload.file.lastModified,
                            uid: payload.file.uid,
                            url: payload.preview,
                        },
                    ],
                },
                is_modifying_guide: true,
            };
        case DELETE_GUIDE_ATTACH:
            return {
                ...state,
                data: {
                    ...state.data,
                    attaches: state.data.attaches.filter(attach => attach.uid !== payload),
                },
            };
        case ADD_GUIDE_ATTACH_FROM_SERVER:
            return {
                ...state,
                data: {
                    ...state.data,
                    attaches: [
                        ...state.data.attaches,
                        ...payload.map(({ id, title, type, thumbnail_url, url }) => ({
                            title,
                            type,
                            thumbnail_url,
                            url,
                            resource_id: id,
                            uid: id,
                        })),
                    ],
                },
                is_modifying_guide: true,
            };
        case ADD_WARNING_ATTACH:
            console.log(payload);
            return {
                ...state,
                data: {
                    ...state.data,
                    warning: {
                        ...state.data.warning,
                        attaches: [
                            ...state.data.warning.attaches,
                            {
                                originFileObj: payload,
                                size: payload.file.size,
                                title: payload.file.name,
                                type: payload.file.type,
                                uid: payload.file.uid,
                                url: payload.preview,
                            },
                        ],
                    },
                },
                is_modifying_guide: true,
            };
        case DELETE_WARNING_ATTACH:
            return {
                ...state,
                data: {
                    ...state.data,
                    warning: {
                        ...state.data.warning,
                        attaches: state.data.warning.attaches.filter(
                            attach => attach.uid !== payload,
                        ),
                    },
                },
            };
        case ADD_WARNING_ATTACH_FROM_SERVER:
            return {
                ...state,
                data: {
                    ...state.data,
                    warning: {
                        ...state.data.warning,
                        attaches: [
                            ...state.data.warning.attaches,
                            ...payload.map(({ id, title, type, thumbnail_url, url }) => ({
                                title,
                                type,
                                thumbnail_url,
                                url,
                                resource_id: id,
                                uid: id,
                            })),
                        ],
                    },
                },
                is_modifying_guide: true,
            };
        case ADD_STEP:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: [
                        ...state.data.steps.slice(0, payload + 1),
                        {
                            attaches: [],
                            description: '',
                            expected_time: null,
                            has_attachments: false,
                            has_expected_time: false,
                            sequence: payload + 2,
                            title: '',
                            tasks: [],
                        },
                        ...state.data.steps
                            .map(step => ({ ...step, sequence: step.sequence + 1 }))
                            .slice(payload + 1),
                    ],
                },
                is_modifying_steps: true,
            };
        case DELETE_STEP:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: [
                        ...state.data.steps.slice(0, payload),
                        ...state.data.steps
                            .map(step => ({ ...step, sequence: step.sequence - 1 }))
                            .slice(payload + 1),
                    ],
                },
                is_modifying_steps: true,
            };
        case ADD_TASK:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: [
                                      ...step.tasks.slice(0, payload.taskSequence),
                                      {
                                          actions: [],
                                          attaches: [],
                                          description: '',
                                          has_attachments: false,
                                          sequence: payload.taskSequence + 1,
                                          title: '',
                                          type: 'NONE',
                                      },
                                      ...step.tasks
                                          .map(task => ({ ...task, sequence: task.sequence + 1 }))
                                          .slice(payload.taskSequence),
                                  ],
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case DELETE_TASK:
            return {
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: [
                                      ...step.tasks.slice(0, payload.taskIndex),
                                      ...step.tasks
                                          .map(task => ({ ...task, sequence: task.sequence - 1 }))
                                          .slice(payload.taskIndex + 1),
                                  ],
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case ADD_ACTION:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: step.tasks.map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                actions: [
                                                    ...task.actions.slice(0, payload.actionIndex),
                                                    {
                                                        taskSequence: task.sequence,
                                                        title: '',
                                                        description: '',
                                                        sequence: payload.actionIndex + 1,
                                                    },
                                                    ...task.actions
                                                        .map(action => ({
                                                            ...action,
                                                            sequence: action.sequence + 1,
                                                        }))
                                                        .slice(payload.actionIndex),
                                                ],
                                                type:
                                                    [...task.actions].length === 0
                                                        ? 'CHECK'
                                                        : task.type,
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case DELETE_ACTION:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: step.tasks.map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                actions: [
                                                    ...task.actions.slice(0, payload.actionIndex),
                                                    ...task.actions
                                                        .map(action => ({
                                                            ...action,
                                                            sequence: action.sequence - 1,
                                                        }))
                                                        .slice(payload.actionIndex + 1),
                                                ],
                                                type:
                                                    [...task.actions].length === 1
                                                        ? 'NONE'
                                                        : task.type,
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case ADD_STEP_ATTACH:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.sequence
                            ? {
                                  ...step,
                                  attaches: [
                                      ...step.attaches,
                                      {
                                          originFileObj: payload.file,
                                          size: payload.file.size,
                                          title: payload.file.name,
                                          type: payload.file.type,
                                          uid: payload.file.uid,
                                          url: payload.preview,
                                      },
                                  ],
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case DELETE_STEP_ATTACH:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.sequence
                            ? {
                                  ...step,
                                  attaches: step.attaches.filter(
                                      attach => attach.uid !== payload.uid,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case DELETE_ALL_STEP_ATTACH:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload
                            ? {
                                  ...step,
                                  attaches: [],
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case ADD_STEP_ATTACH_FROM_SERVER:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.sequence
                            ? {
                                  ...step,
                                  attaches: [
                                      ...step.attaches,
                                      ...payload.file.map(
                                          ({ id, title, type, thumbnail_url, url }) => ({
                                              title,
                                              type,
                                              thumbnail_url,
                                              url,
                                              guide_id: null,
                                              resource_id: id,
                                              uid: id,
                                          }),
                                      ),
                                  ],
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case ADD_GUIDE_TO_STEP:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.sequence
                            ? {
                                  ...step,
                                  attaches: [
                                      ...step.attaches,
                                      {
                                          description: payload.guide.description,
                                          guide_id: payload.guide.id,
                                          resource_id: null,
                                          step_index: payload.guide.step_index,
                                          title: payload.guide.title,
                                          type: 'GUIDE',
                                          uid: payload.guide.id,
                                          url: 'icon/model.png',
                                      },
                                  ],
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case DELETE_STEP_GUIDE_UPLOAD:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.sequence
                            ? {
                                  ...step,
                                  guide_attaches: step.guide_attaches.filter(
                                      file => file.guide_id !== payload.guide_id,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case CHANGE_STEP_INPUT:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.sequence
                            ? {
                                  ...step,
                                  [payload.type]: payload.value,
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case ADD_TASK_ATTACH:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: step.tasks.map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                attaches: [
                                                    ...task.attaches,
                                                    {
                                                        originFileObj: payload.file,
                                                        size: payload.file.size,
                                                        title: payload.file.name,
                                                        type: payload.file.type,
                                                        uid: payload.file.uid,
                                                        url: payload.preview,
                                                    },
                                                ],
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case DELETE_TASK_ATTACH:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: step.tasks.map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                attaches: task.attaches.filter(
                                                    attach => attach.uid !== payload.uid,
                                                ),
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case DELETE_ALL_TASK_ATTACH:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: step.tasks.map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                attaches: [],
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case ADD_TASK_ATTACH_FROM_SERVER:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: step.tasks.map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                attaches: [
                                                    ...task.attaches,
                                                    ...payload.file.map(
                                                        ({
                                                            id,
                                                            title,
                                                            type,
                                                            thumbnail_url,
                                                            url,
                                                        }) => ({
                                                            title,
                                                            type,
                                                            thumbnail_url,
                                                            url,
                                                            guide_id: null,
                                                            resource_id: id,
                                                            uid: id,
                                                        }),
                                                    ),
                                                ],
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case ADD_GUIDE_TO_TASK:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: step.tasks.map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                attaches: [
                                                    ...task.attaches,
                                                    {
                                                        description: payload.guide.description,
                                                        guide_id: payload.guide.id,
                                                        resource_id: null,
                                                        step_index: payload.guide.step_index,
                                                        title: payload.guide.title,
                                                        type: 'GUIDE',
                                                        uid: payload.guide.id,
                                                        url: 'icon/model.png',
                                                    },
                                                ],
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case DELETE_TASK_GUIDE_UPLOAD:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: step.tasks.map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                guide_attaches: task.guide_attaches.filter(
                                                    file => file.guide_id !== payload.guide_id,
                                                ),
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case CHANGE_TASK_INPUT:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: [...step.tasks].map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                [payload.type]: payload.value,
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case CHANGE_ACTION_INPUT:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: [...step.tasks].map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                actions: [...task.actions].map(action =>
                                                    action.sequence === payload.actionSequence
                                                        ? {
                                                              ...action,
                                                              title: payload.value,
                                                          }
                                                        : action,
                                                ),
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
                is_modifying_steps: true,
            };
        case SORT_STEPS:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: payload,
                },
                is_modifying_steps: true,
            };
        case SELECT_TOOLS:
            return {
                ...state,
                data: {
                    ...state.data,
                    tools: [...state.data.tools, payload],
                },
                is_modifying_guide: true,
            };
        case DELETE_TOOLS:
            return {
                ...state,
                data: {
                    ...state.data,
                    tools: state.data.tools.filter((_x, i) => i !== payload),
                },
                is_modifying_guide: true,
            };
        case CHANGE_TOOLS_INPUT:
            return {
                ...state,
                data: {
                    ...state.data,
                    tools: state.data.tools.map((tool, i) =>
                        i === payload.index
                            ? {
                                  ...tool,
                                  title: payload.value,
                              }
                            : tool,
                    ),
                },
                is_modifying_guide: true,
            };
        case SET_DEFAULT_GUIDE_PRIVACY_LEVEL:
            return {
                ...state,
                data: {
                    ...state.data,
                    privacy_level: payload,
                },
            };
        case CHANGE_GUIDE_ATTACH_TITLE:
            return {
                ...state,
                data: {
                    ...state.data,
                    attaches: state.data.attaches.map(attach =>
                        attach.uid === payload.uid
                            ? {
                                  ...attach,
                                  title: payload.title,
                              }
                            : attach,
                    ),
                },
            };
        case CHANGE_WARNING_ATTACH_TITLE:
            return {
                ...state,
                data: {
                    ...state.data,
                    warning: {
                        ...state.data.warning,
                        attaches: state.data.warning.attaches.map(attach =>
                            attach.uid === payload.uid
                                ? {
                                      ...attach,
                                      title: payload.title,
                                  }
                                : attach,
                        ),
                    },
                },
            };
        case CHANGE_STEP_ATTACH_TITLE:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.sequence
                            ? {
                                  ...step,
                                  attaches: step.attaches.map(attach =>
                                      attach.uid === payload.uid
                                          ? {
                                                ...attach,
                                                title: payload.title,
                                            }
                                          : attach,
                                  ),
                              }
                            : step,
                    ),
                },
            };
        case CHANGE_TASK_ATTACH_TITLE:
            return {
                ...state,
                data: {
                    ...state.data,
                    steps: state.data.steps.map(step =>
                        step.sequence === payload.stepSequence
                            ? {
                                  ...step,
                                  tasks: step.tasks.map(task =>
                                      task.sequence === payload.taskSequence
                                          ? {
                                                ...task,
                                                attaches: task.attaches.map(attach =>
                                                    attach.uid === payload.uid
                                                        ? {
                                                              ...attach,
                                                              title: payload.title,
                                                          }
                                                        : attach,
                                                ),
                                            }
                                          : task,
                                  ),
                              }
                            : step,
                    ),
                },
            };
        case LIKE_ARC_REQUEST:
        case UNLIKE_ARC_REQUEST:
            return {
                ...state,
                data: {
                    ...state.data,
                    is_liking: true,
                },
            };
        case LIKE_ARC_SUCCESS:
            return {
                ...state,
                data: {
                    ...state.data,
                    is_liked: true,
                    is_liking: false,
                    like_count: payload.like_count,
                },
            };
        case UNLIKE_ARC_SUCCESS:
            return {
                ...state,
                data: {
                    ...state.data,
                    is_liked: false,
                    is_liking: false,
                    like_count: payload.like_count,
                },
            };
        default:
            return state;
    }
};

export default guideReducer;
