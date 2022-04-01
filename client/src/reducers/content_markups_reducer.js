import undoable from 'redux-undo';
import {
    ADD_CONTENT_MARK_UPS,
    UPDATE_CONTENT_MARK_UPS,
    RESET_CONTENT_MARK_UPS,
    REMOVE_CONTENT_MARK_UPS
} from '../actions/types';

const INITIAL_STATE = {
    content_markups: [],
};
const contentMarkupsReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case ADD_CONTENT_MARK_UPS: {
            let markups = [...state.content_markups, payload]
            return {
                ...state,
                content_markups: markups,
            };
        }

        case UPDATE_CONTENT_MARK_UPS: {
            let content_markup = state.content_markups.find(element => element.markup_id === payload.markup_id);

            if (!content_markup) {
                content_markup = {};
            }

            let content_markups = state.content_markups.filter(
                element => element.markup_id !== payload.markup_id,
            );

            content_markups.push(payload);

            return {
                ...state,
                content_markups: content_markups,
            };
        }

        case REMOVE_CONTENT_MARK_UPS: {
            let content_markups = state.content_markups.filter(
                element => element.markup_id !== payload,
            );

            return {
                ...state,
                content_markups: content_markups,
            };
        }

        case RESET_CONTENT_MARK_UPS: {
            return {
                ...state,
                content_markups: [],
            };
        }

        default:
            return state;
    }
};

const undoableContentMarkupsReducer = undoable(contentMarkupsReducer);

export default undoableContentMarkupsReducer;
