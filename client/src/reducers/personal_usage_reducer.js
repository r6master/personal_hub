import {
    FETCH_PERSONAL_USAGE_FAIL,
    FETCH_PERSONAL_USAGE_REQUEST,
    FETCH_PERSONAL_USAGE_SUCCESS,
    FETCH_PERSONAL_USAGE_CHART_FAIL,
    FETCH_PERSONAL_USAGE_CHART_REQUEST,
    FETCH_PERSONAL_USAGE_CHART_SUCCESS,
    RESET_PERSONAL_USAGE,
} from '../actions/types';

const INITIAL_STATE = {
    bar_type: {},
    chart_type: {},
    error_msg: '',
    is_fetching: false,
};

const personalUsageReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_PERSONAL_USAGE_REQUEST:
            return {
                ...state,
                is_fetching: payload,
            };
        case FETCH_PERSONAL_USAGE_SUCCESS:
            return {
                ...state,
                bar_type: payload.bar_type,
                chart_type: payload.chart_type,
                is_fetching: false,
                error_msg: '',
            };
        case FETCH_PERSONAL_USAGE_FAIL:
            return {
                ...state,
                bar_type: {},
                chart_type: {},
                is_fetching: false,
                error_msg: payload,
            };

        case FETCH_PERSONAL_USAGE_CHART_REQUEST:
            return {
                ...state,
                is_fetching: payload,
            };
        case FETCH_PERSONAL_USAGE_CHART_SUCCESS:
            return {
                ...state,
                chart_type: payload,
                is_fetching: false,
                error_msg: '',
            };
        case FETCH_PERSONAL_USAGE_CHART_FAIL:
            return {
                ...state,
                chart_type: {},
                is_fetching: false,
                error_msg: payload,
            };
        case RESET_PERSONAL_USAGE:
            return INITIAL_STATE;
        default:
            return state;
    }
};

export default personalUsageReducer;
