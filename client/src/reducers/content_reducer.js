import {
    SET_CONTENTS,
    RESET_CONTENTS,
    SET_CONTENT,
    RESET_CONTENT,
    SET_CONTENTS_PAGE,
    RESET_CONTENTS_PAGE,
    DELETE_CONTENT
} from '../actions/types';

const INITIAL_STATE = {
    contents: [],
    content: {},
    page: {
        limit: 9,
        currentPage: 0,
        totalCount: 0,
        totalPage: 0,
    },
};

const contentReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case SET_CONTENTS:
            return {
                ...state,
                contents: payload.contents,
                page: {
                    limit: parseInt(payload.limit),
                    totalCount: payload.total_count,
                    totalPage: Math.ceil(payload.total_count / parseInt(payload.limit)),
                    currentPage: parseInt(payload.page),
                },
            };
        case DELETE_CONTENT:
            return {
                ...state,
                contents: state.contents !== [] && [
                    ...state.contents.filter(content => content.id !== payload)
                ],
                content: {},
            };
        case RESET_CONTENTS:
            return {
                ...state,
                contents: [],
            };
        case SET_CONTENT:
            return {
                ...state,
                content: payload,
            };
        case RESET_CONTENT:
            return {
                ...state,
                content: {},
            };

        case SET_CONTENTS_PAGE:
            return {
                ...state,
                page: {
                    ...state.page,
                    currentPage: parseInt(payload),
                },
            };

        case RESET_CONTENTS_PAGE:
            return {
                ...state,
                page: INITIAL_STATE.page,
            };
        default:
            return state;
    }
};

export default contentReducer;
