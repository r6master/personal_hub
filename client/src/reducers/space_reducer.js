import {
    FETCH_SPACES_REQUEST,
    FETCH_SPACES_SUCCESS,
    FETCH_SPACES_FAIL,
    RESET_SPACES,
    FETCH_SPACE_REQUEST,
    FETCH_SPACE_SUCCESS,
    FETCH_SPACE_FAIL,
    RESET_SPACE,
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
