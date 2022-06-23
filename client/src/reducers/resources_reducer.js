import {
    FETCH_RESOURCE_LIST_REQUEST,
    FETCH_RESOURCE_LIST_SUCCESS,
    FETCH_RESOURCE_LIST_FAIL,
    DELETE_RESOURCE,
    RESET_DELETE_RESOURCE,
    UPDATE_RESOURCE,
    RESET_UPDATE_RESOURCE,
    RESET_RESOURCE_LIST,
    RESET_RESOURCE_LIKE,
    LIKE_RESOURCE_REQUEST,
    LIKE_RESOURCE_SUCCESS,
    UNLIKE_RESOURCE_REQUEST,
    UNLIKE_RESOURCE_SUCCESS,
} from '../actions/types';

const INITIAL_STATE = {
    data: [],
    is_added: false,
    is_deleted: false,
    is_fetching: false,
    is_updated: false,
    page: 0,
    limit: 0,
    total_count: 0,
    error_msg: null,
};

function resourcesReducer(state = INITIAL_STATE, { type, payload }) {
    switch (type) {
        case FETCH_RESOURCE_LIST_REQUEST:
            return {
                ...state,
                is_fetching: payload,
            };
        case FETCH_RESOURCE_LIST_SUCCESS:
            return {
                ...state,
                data: payload.resources,
                page: parseInt(payload.page),
                limit: parseInt(payload.limit),
                total_count: parseInt(payload.total_count),
                is_fetching: false,
                error_msg: null,
            };
        case FETCH_RESOURCE_LIST_FAIL:
            return {
                ...state,
                data: [],
                is_fetching: false,
                error_msg: payload,
            };
        case UPDATE_RESOURCE:
            return {
                ...state,
                is_updated: payload,
            };
        case RESET_UPDATE_RESOURCE:
            return {
                ...state,
                is_updated: payload,
            };
        case DELETE_RESOURCE:
            return {
                ...state,
                data: state.data?.filter(resource => resource.id !== payload),
                is_deleted: true,
            };
        case LIKE_RESOURCE_REQUEST:
        case UNLIKE_RESOURCE_REQUEST:
            return {
                ...state,
                data: state.data?.map(resource =>
                    resource.id === payload
                        ? {
                              ...resource,
                              is_liking: true,
                          }
                        : resource,
                ),
            };
        case LIKE_RESOURCE_SUCCESS:
            return {
                ...state,
                data: state.data?.map(resource =>
                    resource.id === payload.resource_id
                        ? {
                              ...resource,
                              like_count: payload.like_count,
                              is_liked: true,
                              is_liking: false,
                          }
                        : resource,
                ),
            };
        case UNLIKE_RESOURCE_SUCCESS:
            return {
                ...state,
                data: state.data?.map(resource =>
                    resource.id === payload.resource_id
                        ? {
                              ...resource,
                              like_count: payload.like_count,
                              is_liked: false,
                              is_liking: false,
                          }
                        : resource,
                ),
            };
        case RESET_RESOURCE_LIKE:
            return {
                ...state,
                is_liked: payload,
            };
        case RESET_DELETE_RESOURCE:
            return {
                ...state,
                is_deleted: payload,
            };
        case RESET_RESOURCE_LIST:
            return INITIAL_STATE;
        default:
            return state;
    }
}

export default resourcesReducer;
