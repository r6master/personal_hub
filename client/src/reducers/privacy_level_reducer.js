import {
    FETCH_PRIVACY_LEVEL_DATA_SUCCESS,
    RESET_PRIVACY_LEVEL_DATA,
} from '../actions/types';

const INITIAL_STATE = {
    privacy_level: []
};

const privacyLevelReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case FETCH_PRIVACY_LEVEL_DATA_SUCCESS:
            return {
                ...state,
                privacy_level: payload
            };

        case RESET_PRIVACY_LEVEL_DATA:
            return {
                ...state,
                privacy_level: []
            };
        default:
            return state;
    }
};

export default privacyLevelReducer;
