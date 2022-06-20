import {
    FETCH_RESOURCE_DATA_REQUEST,
    FETCH_RESOURCE_DATA_SUCCESS,
    FETCH_RESOURCE_DATA_FAIL,
    RESET_RESOURCE_DATA,
    LIKE_RESOURCE_REQUEST,
    LIKE_RESOURCE_SUCCESS,
    UNLIKE_RESOURCE_REQUEST,
    UNLIKE_RESOURCE_SUCCESS,
} from '../actions/types';

const INITIAL_STATE = {
    data: {},
    is_fetching: false,
    error_msg: null,
};

function resourceReducer(state = INITIAL_STATE, { type, payload }) {
    switch (type) {
        case FETCH_RESOURCE_DATA_REQUEST:
            return {
                ...state,
                is_fetching: payload,
            };
        case FETCH_RESOURCE_DATA_SUCCESS:
            return {
                ...state,
                // data: { ...payload, is_liked: null },
                data: {
                    ...payload,
                    // description: payload.description === null ? '' : payload.description,
                },
                is_fetching: false,
                error_msg: null,
            };
        case FETCH_RESOURCE_DATA_FAIL:
            return {
                ...state,
                data: {},
                is_fetching: false,
                error_msg: payload,
            };
        case LIKE_RESOURCE_REQUEST:
        case UNLIKE_RESOURCE_REQUEST:
            return {
                ...state,
                data: {
                    ...state.data,
                    is_liking: true,
                },
            };
        case LIKE_RESOURCE_SUCCESS:
            return {
                ...state,
                data: {
                    ...state.data,
                    is_liked: true,
                    is_liking: false,
                    like_count: payload.like_count,
                },
            };
        case UNLIKE_RESOURCE_SUCCESS:
            return {
                ...state,
                data: {
                    ...state.data,
                    is_liked: false,
                    is_liking: false,
                    like_count: payload.like_count,
                },
            };
        case RESET_RESOURCE_DATA:
            return INITIAL_STATE;
        default:
            return state;
    }
}

export default resourceReducer;
