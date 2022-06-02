import {
    SET_CONTENT_CONTROL,
    RESET_CONTENT_CONTROL
} from '../actions/types';

const INITIAL_STATE = {
    control: {}
};
const contentControlReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case SET_CONTENT_CONTROL: {
            return {
                ...state,
                control: payload,
            };
        }
        case RESET_CONTENT_CONTROL: {
            return {
                ...state,
                control: {},
            };
        }
        default:
            return state;
    }
};

export default contentControlReducer;
