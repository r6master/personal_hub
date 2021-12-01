import {
    FETCH_ASSIGN_USER_COMPANY_REQUEST,
    FETCH_ASSIGN_USER_COMPANY_SUCCESS,
    FETCH_ASSIGN_USER_COMPANY_FAIL,
    FETCH_ASSIGN_USER_DOMAIN_REQUEST,
    FETCH_ASSIGN_USER_DOMAIN_SUCCESS,
    FETCH_ASSIGN_USER_DOMAIN_FAIL,
    RESET_ASSIGNED_USERS_DATA,
    SET_ASSIGN_USER_COMPANY,
    RESET_ASSIGN_USER_COMPANY,
} from '../actions/types';

const INITIAL_STATE = {
    users_data: [],
    company_id: null,
    is_fetching_data: null,
    error_msg: null,
};

function assignUserReducer(state = INITIAL_STATE, { type, payload }) {
    switch (type) {
        case FETCH_ASSIGN_USER_COMPANY_REQUEST:
            return {
                ...state,
                is_fetching_data: payload,
            };
        case FETCH_ASSIGN_USER_COMPANY_SUCCESS:
            return {
                ...state,
                is_fetching_data: false,
                users_data: payload,
                error_msg: null,
            };
        case FETCH_ASSIGN_USER_COMPANY_FAIL:
            return {
                ...state,
                is_fetching_data: false,
                error_msg: payload,
            };
        case FETCH_ASSIGN_USER_DOMAIN_REQUEST:
            return {
                ...state,
                is_fetching_data: payload,
            };
        case FETCH_ASSIGN_USER_DOMAIN_SUCCESS:
            return {
                ...state,
                is_fetching_data: false,
                users_data: payload,
                error_msg: null,
            };
        case FETCH_ASSIGN_USER_DOMAIN_FAIL:
            return {
                ...state,
                is_fetching_data: false,
                error_msg: payload,
            };
        case RESET_ASSIGNED_USERS_DATA:
            return {
                ...state,
                is_fetching_data: false,
                users_data: [],
                error_msg: null,
            };
        case SET_ASSIGN_USER_COMPANY:
            return {
                ...state,
                company_id: payload,
            };
        case RESET_ASSIGN_USER_COMPANY:
            return {
                ...state,
                company_id: null,
            };
        default:
            return state;
    }
}

export default assignUserReducer;
