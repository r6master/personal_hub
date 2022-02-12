import {
    ADD_SPACES,
    RESET_SPACES,
    SET_SPACE,
    RESET_SPACE,
    CHANGE_SPACE,
    ADD_SPACE_USER,
    REMOVE_SPACE_USER,
    SET_PAGE,
    ADD_SPACE_CHAT,
    CONFIRM_SPACE_CHAT,
    RESET_SPACE_CHAT,
    UPDATE_SPACE_USER,
} from '../actions/types';

const INITIAL_STATE = {
    spaces: [],
    space: {},
    space_chat: {
        isNew: false,
        messages: [],
    },
    current_page: 0,
    is_spaces_fetching: false,
    is_space_fetching: false,
    error_msg: null,
};

const spaceReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case ADD_SPACES:
            const spaces = [...new Set([...state.spaces, ...payload])];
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
        case ADD_SPACE_USER: {
            let space_user = state.space.users;
            space_user.push(payload);
            return {
                ...state,
                space: {
                    ...state.space,
                    users: space_user,
                },
            };
        }
        case UPDATE_SPACE_USER: {
            let space_user = state.space.users.filter(
                element => element.user_id !== payload.user_id,
            );
            space_user.push(payload);
            return {
                ...state,
                space: {
                    ...state.space,
                    users: space_user,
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
        case RESET_SPACE:
            return {
                ...state,
                space: null,
            };
        case SET_PAGE:
            return {
                ...state,
                current_page: payload,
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
        default:
            return state;
    }
};

export default spaceReducer;
