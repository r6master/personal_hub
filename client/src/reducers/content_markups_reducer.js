import undoable from 'redux-undo';
import {
    ADD_CONTENT_MARK_UPS,
    UPDATE_CONTENT_MARK_UPS,
    RESET_CONTENT_MARK_UPS,
    REMOVE_CONTENT_MARK_UPS,
} from '../actions/types';
import * as types from '../components/Space/type';

const INITIAL_STATE = {
    content_markups: [],
};
const contentMarkupsReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case ADD_CONTENT_MARK_UPS: {
            let markups = [...state.content_markups, payload];
            return {
                ...state,
                content_markups: markups,
            };
        }

        case UPDATE_CONTENT_MARK_UPS: {
            console.log(payload);
            let content_markup = state.content_markups.find(element => element.id === payload.id);

            if (!content_markup) {
                content_markup = {};
            }

            if (payload.mode === types.CURSOR_TOOL) {
                payload.mode = content_markup.mode;
            }

            let content_markups = state.content_markups.filter(
                element => element.id !== payload.id,
            );

            content_markups.push(payload);

            return {
                ...state,
                content_markups: content_markups,
            };
        }

        case REMOVE_CONTENT_MARK_UPS: {
            let content_markups = state.content_markups;
            for (const id of payload) {
                content_markups = content_markups.filter(element => element.id !== id);
            }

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
