import { FETCH_USERS_LIST_WITHOUT_COMPANY_REQUEST, FETCH_USERS_LIST_WITHOUT_COMPANY_SUCCESS, FETCH_USERS_LIST_WITHOUT_COMPANY_FAIL } from '../actions/types';

const INITIAL_STATE = {
    data: [],
    is_fetching: false,
    error_msg: null
};

const usersWithoutCompanyReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_USERS_LIST_WITHOUT_COMPANY_REQUEST:
            return {
                ...state,
                data: [],
                is_fetching: payload,
                error_msg: null
            };
        case FETCH_USERS_LIST_WITHOUT_COMPANY_SUCCESS:
            return {
                ...state,
                data: payload,
                is_fetching: false,
                error_msg: null
            };
        case FETCH_USERS_LIST_WITHOUT_COMPANY_FAIL:
            return {
                ...state,
                data: [],
                is_fetching: false,
                error_msg: payload
            };
        default:
            return state;
    }
};

export default usersWithoutCompanyReducer;