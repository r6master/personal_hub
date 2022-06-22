import {
    FETCH_GUIDE_LIST_REQUEST,
    FETCH_GUIDE_LIST_SUCCESS,
    FETCH_GUIDE_LIST_FAIL,
    DELETE_GUIDE,
    RESET_DELETE_GUIDE,
    RESET_GUIDE_LIST,
    RESET_GUIDE_LIKE,
    LIKE_ARC_REQUEST,
    LIKE_ARC_SUCCESS,
    UNLIKE_ARC_REQUEST,
    UNLIKE_ARC_SUCCESS,
    UPDATE_GUIDE_LIST,
    RESET_UPDATE_GUIDE_LIST,
} from '../actions/types';

const INITIAL_STATE = {
    is_deleted: false,
    is_fetching: false,
    is_liked: false,
    is_updated: false,
    data: [],
    error_msg: null,
};

function guidesReducer(state = INITIAL_STATE, { type, payload }) {
    switch (type) {
        case FETCH_GUIDE_LIST_REQUEST:
            return {
                ...state,
                is_fetching: payload,
            };
        case FETCH_GUIDE_LIST_SUCCESS:
            return {
                ...state,
                is_fetching: false,
                data: payload.guides,
                // data: payload.results,
                error_msg: null,
            };
        case FETCH_GUIDE_LIST_FAIL:
            return {
                ...state,
                is_fetching: false,
                data: [],
                error_msg: payload,
            };
        case DELETE_GUIDE:
            return {
                ...state,
                data: state.data?.filter(guide => guide.id !== payload),
                is_deleted: true,
            };
        case RESET_DELETE_GUIDE:
            return {
                ...state,
                is_deleted: false,
            };
        case RESET_GUIDE_LIST:
            return INITIAL_STATE;
        case LIKE_ARC_REQUEST:
        case UNLIKE_ARC_REQUEST:
            return {
                ...state,
                data: state.data.map(guide =>
                    guide.id === payload
                        ? {
                              ...guide,
                              is_liking: true,
                          }
                        : guide,
                ),
            };
        case LIKE_ARC_SUCCESS:
            return {
                ...state,
                data: state.data.map(guide =>
                    guide.id === payload.guide_id
                        ? {
                              ...guide,
                              is_liked: true,
                              like_count: payload.like_count,
                              is_liking: false,
                          }
                        : guide,
                ),
                is_liked: true,
            };
        case UNLIKE_ARC_SUCCESS:
            return {
                ...state,
                data: state.data.map(guide =>
                    guide.id === payload.guide_id
                        ? {
                              ...guide,
                              is_liked: false,
                              like_count: payload.like_count,
                              is_liking: false,
                          }
                        : guide,
                ),
            };
        case RESET_GUIDE_LIKE:
            return {
                ...state,
                is_liked: payload,
            };
        case UPDATE_GUIDE_LIST:
            return {
                ...state,
                is_updated: payload,
            };
        case RESET_UPDATE_GUIDE_LIST:
            return {
                ...state,
                is_updated: payload,
            };

        default:
            return state;
    }
}

export default guidesReducer;
