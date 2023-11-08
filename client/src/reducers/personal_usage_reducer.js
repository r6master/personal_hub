import {
    FETCH_PERSONAL_USAGE_FAIL,
    FETCH_PERSONAL_USAGE_REQUEST,
    FETCH_PERSONAL_USAGE_SUCCESS,
    RESET_PERSONAL_USAGE,
} from '../actions/types';

const INITIAL_STATE = {
    storage:{},
    streaming: {},
    content: {},
    space: {},
    error_msg: '',
    is_fetching: null,
};

const personalUsageReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_PERSONAL_USAGE_REQUEST:
            return {
                ...state,
                is_fetching: true,
            };
        case FETCH_PERSONAL_USAGE_SUCCESS:
            return {
                ...state,
                storage: payload.storage,
                streaming: payload.streaming,
                content: payload.content,
                space: payload.space,
                is_fetching: false,
                error_msg: '',
            };
        case FETCH_PERSONAL_USAGE_FAIL:
            return {
                ...state,
                storage:{},
                streaming: {},
                content: {},
                space: {},
                is_fetching: null,
                error_msg: payload,
            };
        case RESET_PERSONAL_USAGE:
            return INITIAL_STATE;
        default:
            return state;
    }
};

export default personalUsageReducer;
