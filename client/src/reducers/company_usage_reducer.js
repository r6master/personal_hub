import {
    FETCH_COMPANY_USAGE_REQUEST,
    FETCH_COMPANY_USAGE_SUCCESS,
    FETCH_COMPANY_USAGE_FAIL,
    FETCH_COMPANY_USAGE_CHART_FAIL,
    FETCH_COMPANY_USAGE_CHART_REQUEST,
    FETCH_COMPANY_USAGE_CHART_SUCCESS,
    RESET_COMPANY_USAGE,
} from '../actions/types';

const INITIAL_STATE = {
    bar_type: {},
    chart_type: {},
    error_msg: '',
    is_fetching: false,
};

const companyUsageReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_COMPANY_USAGE_REQUEST:
            return {
                ...state,
                is_fetching: payload,
            };
        case FETCH_COMPANY_USAGE_SUCCESS:
            return {
                ...state,
                bar_type: payload.bar_type,
                chart_type: payload.chart_type,
                is_fetching: false,
                error_msg: '',
            };
        case FETCH_COMPANY_USAGE_FAIL:
            return {
                ...state,
                bar_type: {},
                chart_type: {},
                is_fetching: false,
                error_msg: payload,
            };

        case FETCH_COMPANY_USAGE_CHART_REQUEST:
            return {
                ...state,
                is_fetching: payload,
            };
        case FETCH_COMPANY_USAGE_CHART_SUCCESS:
            return {
                ...state,
                chart_type: payload,
                is_fetching: false,
                error_msg: '',
            };
        case FETCH_COMPANY_USAGE_CHART_FAIL:
            return {
                ...state,
                chart_type: {},
                is_fetching: false,
                error_msg: payload,
            };
        case RESET_COMPANY_USAGE:
            return INITIAL_STATE;
        default:
            return state;
    }
};

export default companyUsageReducer;
