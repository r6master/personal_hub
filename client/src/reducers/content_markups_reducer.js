import undoable from 'redux-undo';
import {
    ADD_CONTENT_MARK_UPS,
    UPDATE_CONTENT_MARK_UPS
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
            let content_markup = state.content_markups.find(element => element.key === payload.key);

            if (!content_markup) {
                content_markup = {};
            }

            let content_markups = state.content_markups.filter(
                element => element.key !== payload.key,
            );

            content_markup = [
                {
                    ...content_markup,
                    ...payload,
                },
            ];

            content_markups = [...new Set([...content_markups, ...content_markup])];

            return {
                ...state,
                content_markups: content_markups,
            };
        }
        default:
            return state;
    }
};

const undoableContentMarkupsReducer = undoable(contentMarkupsReducer);

export default undoableContentMarkupsReducer;
