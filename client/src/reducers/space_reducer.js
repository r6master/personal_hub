import {
    ADD_SPACES,
    RESET_SPACES,
    SET_SPACE,
    RESET_SPACE,
    CHANGE_SPACE,
    REMOVE_SPACE_USER,
    ADD_SPACE_CHAT,
    CONFIRM_SPACE_CHAT,
    RESET_SPACE_CHAT,
    UPDATE_SPACE_USER,
    UPDATE_SPACE_CONTENT,
    REMOVE_SPACE_CONTENT,
    SET_SPACE_WEB_RTC_OPTION,
    RESET_SPACE_WEB_RTC_OPTION,
    SET_SPACE_TOOL_BAR_OPTION,
    RESET_SPACE_TOOL_BAR_OPTION,
    UPDATE_SPACE_CONTENT_MARKUP,
    REMOVE_SPACE_CONTENT_MARKUP,
    RESET_SPACE_CONTENT_MARKUP,
} from '../actions/types';

const INITIAL_STATE = {
    spaces: [],
    space: {},
    webRTCOption: {
        isMic: true,
        isSound: true,
        isArCAM: false,
    },
    space_chat: {
        isNew: false,
        messages: [],
    },
    toolBarOption: {},
    current_page: 0,
    zoom: 100,
    is_spaces_fetching: false,
    is_space_fetching: false,
    error_msg: null,
};

const spaceReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case ADD_SPACES:
            let spaces = [...state.spaces, ...payload];
            spaces = spaces.filter(
                (space, index, self) => index === self.findIndex(t => t.id === space.id),
            );
            return {
                ...state,
                spaces: spaces,
            };
        case RESET_SPACES:
            return {
                ...state,
                spaces: [],
            };
        case SET_SPACE:
            return {
                ...state,
                space: payload,
            };
        case CHANGE_SPACE:
            return {
                ...state,
                space: payload,
            };
        case UPDATE_SPACE_USER: {
            if (!payload) return state;

            let space_user = state.space.users.find(element => element.user_id === payload.user_id);

            if (!space_user) {
                space_user = {};
            }

            let space_users = state.space.users.filter(
                element => element.user_id !== payload.user_id,
            );

            if (payload.has_control) {
                space_users = space_users.map(element => {
                    element.has_control = false;
                    return element;
                });
            }

            space_user = [
                {
                    ...space_user,
                    ...payload,
                },
            ];

            space_users = [...new Set([...space_users, ...space_user])];
            return {
                ...state,
                space: {
                    ...state.space,
                    users: space_users,
                },
            };
        }
        case REMOVE_SPACE_USER: {
            let space_user =
                state.space.users !== null
                    ? state.space.users.filter(element => element.user_id !== payload)
                    : null;
            return {
                ...state,
                space: {
                    ...state.space,
                    users: space_user,
                },
            };
        }
        case UPDATE_SPACE_CONTENT: {
            let space_content = state.space.contents.find(element => element.id === payload.id);
            if (!space_content) {
                space_content = {};
            }

            space_content = {
                ...space_content,
                ...payload,
            };

            let space_contents = state.space.contents.map(element => {
                if (element.id !== payload.id) {
                    if (element.activate) {
                        element.activate = false;
                        return element;
                    }
                    return element;
                }
                return (element = space_content);
            });

            const isNew = space_contents.findIndex(content => content.id === payload.id);
            if (isNew === -1) {
                space_contents.push(space_content);
            }

            return {
                ...state,
                space: {
                    ...state.space,
                    contents: space_contents,
                },
            };
        }

        case REMOVE_SPACE_CONTENT: {
            let space_contents =
                state.space.contents !== null
                    ? state.space.contents.filter(element => element.id !== payload)
                    : null;
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: space_contents,
                },
            };
        }

        case UPDATE_SPACE_CONTENT_MARKUP: {
            let contents = state.space.contents.filter(
                element => element.id !== payload.content_id,
            );
            let content = state.space.contents.find(element => element.id === payload.content_id);
            let markups = content.markups.filter(element => element.id !== payload.id);
            content = {
                ...content,
                markups: [...markups, payload],
            };
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: [...contents, content],
                },
            };
        }

        case REMOVE_SPACE_CONTENT_MARKUP: {
            let contents = state.space.contents.filter(
                element => element.id !== payload.content_id,
            );
            let content = state.space.contents.find(element => element.id === payload.content_id);
            let markups = content.markups.filter(element => element.id !== payload.id);
            content = {
                ...content,
                markups: markups,
            };
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: [...contents, content],
                },
            };
        }

        case RESET_SPACE_CONTENT_MARKUP: {
            let contents = state.space.contents.filter(
                element => element.id !== payload,
            );
            let content = state.space.contents.find(element => element.id === payload);
            content = {
                ...content,
                markups: [],
            };
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: [...contents, content],
                },
            };
        }

        case RESET_SPACE:
            return {
                ...state,
                space: null,
            };
        case ADD_SPACE_CHAT:
            let result_chat = state.space_chat.messages;
            let message = payload;
            const userData = state.space.users.find(item => item.user_id === message.user_id);
            message['user_name'] =
                userData.first_name.charAt(0).toUpperCase() +
                userData.first_name.slice(1) +
                ' ' +
                userData.last_name.charAt(0).toUpperCase() +
                userData.last_name.slice(1);
            result_chat.push(payload);
            return {
                ...state,
                space_chat: {
                    isNew: true,
                    messages: result_chat,
                },
            };
        case CONFIRM_SPACE_CHAT:
            return {
                ...state,
                space_chat: {
                    ...state.space_chat,
                    isNew: false,
                },
            };
        case RESET_SPACE_CHAT:
            return {
                ...state,
                space_chat: {
                    isNew: false,
                    messages: [],
                },
            };

        case SET_SPACE_WEB_RTC_OPTION:
            return {
                ...state,
                webRTCOption: payload,
            };

        case RESET_SPACE_WEB_RTC_OPTION:
            return {
                ...state,
                webRTCOption: {
                    isMic: true,
                    isSound: true,
                    isArCAM: false,
                },
            };

        case SET_SPACE_TOOL_BAR_OPTION:
            return {
                ...state,
                toolBarOption: payload,
            };

        case RESET_SPACE_TOOL_BAR_OPTION:
            return {
                ...state,
                toolBarOption: {},
            };
        default:
            return state;
    }
};

export default spaceReducer;
