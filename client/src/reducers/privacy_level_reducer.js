import {
    FETCH_PRIVACY_LEVEL_DATA_REQUEST,
    FETCH_PRIVACY_LEVEL_DATA_SUCCESS,
    FETCH_PRIVACY_LEVEL_DATA_FAIL,
    RESET_PRIVACY_LEVEL_DATA,
} from '../actions/types';

const INITIAL_STATE = {
    public: '',
    group: '',
    company: '',
    private: '',
    is_fetching: false,
    error_msg: null,
};

const privacyLevelReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_PRIVACY_LEVEL_DATA_REQUEST:
            return {
                ...state,
                is_fetching: payload,
            };
        case FETCH_PRIVACY_LEVEL_DATA_SUCCESS:
            return {
                ...state,
                public: payload.find(element => element.level === 'PUBLIC').id,
                group: payload.find(element => element.level === 'GROUP').id,
                company: payload.find(element => element.level === 'COMPANY').id,
                private: payload.find(element => element.level === 'PRIVATE').id,
                is_fetching: false,
                error_msg: null,
            };
        case FETCH_PRIVACY_LEVEL_DATA_FAIL:
            return {
                ...state,
                public: '',
                group: '',
                company: '',
                private: '',
                is_fetching: false,
                error_msg: payload,
            };

        case RESET_PRIVACY_LEVEL_DATA:
            return {
                ...state,
                public: '',
                group: '',
                company: '',
                private: '',
                is_fetching: false,
                error_msg: payload,
            };
        default:
            return state;
    }
};

export default privacyLevelReducer;
