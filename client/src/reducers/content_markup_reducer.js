import undoable from 'redux-undo';
import {
    SET_CONTENT_MARK_UP,
    RESET_CONTENT_MARK_UP
} from '../actions/types';

const INITIAL_STATE = {
    content_markup: {}
};
const contentMarkupReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case SET_CONTENT_MARK_UP: {
            return {
                ...state,
                content_markup: payload,
            };
        }
        case RESET_CONTENT_MARK_UP: {
            return {
                ...state,
                content_markup: {},
            };
        }
        default:
            return state;
    }
};

const undoableContentMarkupReducer = undoable(contentMarkupReducer);

export default contentMarkupReducer;
