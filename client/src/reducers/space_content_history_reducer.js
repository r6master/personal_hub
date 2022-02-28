import undoable from 'redux-undo';
import {
    ADD_CONTENT_MARK_UP,
    RESET_CONTENT_MARK_UP
} from '../actions/types';

const INITIAL_STATE = {
    content_markups: {},
};
const spaceContentHistory = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case ADD_CONTENT_MARK_UP: {
            return {
                ...state,
                content_markups: payload,
            };
        }
        case RESET_CONTENT_MARK_UP: {
            return {
                ...state,
                content_markups: {},
            };
        }
        default:
            return state;
    }
};

const undoableSpaceContentHistory = undoable(spaceContentHistory);

export default undoableSpaceContentHistory;
