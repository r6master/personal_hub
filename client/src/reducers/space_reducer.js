import {
    FETCH_SPACES_REQUEST,
    FETCH_SPACES_SUCCESS,
    FETCH_SPACES_FAIL,
    RESET_SPACES,
    FETCH_SPACE_REQUEST,
    FETCH_SPACE_SUCCESS,
    FETCH_SPACE_FAIL,
    RESET_SPACE,
    CHANGE_SPACE,
    ADD_SPACE_USER,
    REMOVE_SPACE_USER,
    SET_PAGE,
} from '../actions/types';

const INITIAL_STATE = {
    spaces: null,
    space: null,
    current_page: 0,
    is_spaces_fetching: false,
    is_space_fetching: false,
    error_msg: null,
};

const spaceReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_SPACES_REQUEST:
            return {
                ...state,
                is_spaces_fetching: payload,
            };
        case FETCH_SPACES_SUCCESS:
            return {
                ...state,
                spaces: payload,
                is_spaces_fetching: false,
                error_msg: null,
            };
        case FETCH_SPACES_FAIL:
            return {
                ...state,
                spaces: [],
                is_spaces_fetching: false,
                error_msg: payload,
            };
        case RESET_SPACES:
            return {
                ...state,
                spaces: null,
            };
        case FETCH_SPACE_REQUEST:
            return {
                ...state,
                is_space_fetching: payload,
            };
        case FETCH_SPACE_SUCCESS:
            return {
                ...state,
                space: payload,
                is_space_fetching: false,
                error_msg: null,
            };
        case FETCH_SPACE_FAIL:
            return {
                ...state,
                space: {},
                is_space_fetching: false,
                error_msg: payload,
            };
        case CHANGE_SPACE:
            return {
                ...state,
                space: payload,
            };
        case ADD_SPACE_USER:
            {
                let space_user = state.space.space_entry_users;
                space_user.push(payload);
                return {
                    ...state,
                    space: {
                        ...state.space,
                        space_entry_users: space_user,
                    },
                };
            }
        case REMOVE_SPACE_USER:
            {
                let space_user = state.space.space_entry_users;
                const idx = space_user.findIndex(element => element.id == payload);
                space_user.splice(idx, 1);
                return {
                    ...state,
                    space: {
                        ...state.space,
                        space_entry_users: space_user,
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
        default:
            return state;
    }
};

export default spaceReducer;
