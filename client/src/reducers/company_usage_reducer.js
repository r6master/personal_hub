import {
    FETCH_COMPANY_USAGE_REQUEST,
    FETCH_COMPANY_USAGE_SUCCESS,
    FETCH_COMPANY_USAGE_FAIL,
    RESET_COMPANY_USAGE,
} from '../actions/types';

const INITIAL_STATE = {
    storage:{},
    streaming: {},
    content: {},
    user: {},
    space: {},
    error_msg: '',
    is_fetching: null,
};

const companyUsageReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_COMPANY_USAGE_REQUEST:
            return {
                ...state,
                is_fetching: true,
            };
        case FETCH_COMPANY_USAGE_SUCCESS:
            return {
                ...state,
                storage: payload.storage,
                streaming: payload.streaming,
                content: payload.content,
                user: payload.user,
                space: payload.space,
                is_fetching: false,
                error_msg: '',
            };
        case FETCH_COMPANY_USAGE_FAIL:
            return {
                ...state,
                storage:{},
                streaming: {},
                content: {},
                user: {},
                space: {},
                is_fetching: null,
                error_msg: payload,
            };
        case RESET_COMPANY_USAGE:
            return INITIAL_STATE;
        default:
            return state;
    }
};

export default companyUsageReducer;
