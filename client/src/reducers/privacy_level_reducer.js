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
};

const privacyLevelReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_PRIVACY_LEVEL_DATA_REQUEST:
            return {
                ...state,
            };
        case FETCH_PRIVACY_LEVEL_DATA_SUCCESS:
            return {
                ...state,
                public: payload.find(element => element.level === 'PUBLIC').id,
                group: payload.find(element => element.level === 'GROUP').id,
                company: payload.find(element => element.level === 'COMPANY').id,
                private: payload.find(element => element.level === 'PRIVATE').id,
            };
        case FETCH_PRIVACY_LEVEL_DATA_FAIL:
            return {
                ...state,
                public: '',
                group: '',
                company: '',
                private: '',
            };

        case RESET_PRIVACY_LEVEL_DATA:
            return {
                ...state,
                public: '',
                group: '',
                company: '',
                private: '',
            };
        default:
            return state;
    }
};

export default privacyLevelReducer;
