import {
    SET_RESOURCES,
    RESET_RESOURCES,
    DELETE_RESOURCE,
    UPDATE_RESOURCE,
    RESET_RESOURCE_LIKE,
    LIKE_RESOURCE_REQUEST,
    LIKE_RESOURCE_SUCCESS,
    UNLIKE_RESOURCE_REQUEST,
    UNLIKE_RESOURCE_SUCCESS,
    SET_RESOURCE,
    RESET_RESOURCE,
} from '../actions/types';

const INITIAL_STATE = {
    resources: [],
    resource: {},
};

function resourcesReducer(state = INITIAL_STATE, { type, payload }) {
    switch (type) {
        case SET_RESOURCES:
            return {
                ...state,
                resources: payload,
            };
        case SET_RESOURCE:
            return {
                ...state,
                resource: payload,
            };
        case UPDATE_RESOURCE: {
            let resources = state.resources;
            const idx = resources.findIndex(element => element.id === payload.id);
            resources[idx] = payload;
            return {
                ...state,
                resources: resources,
            };
        }
        case DELETE_RESOURCE:
            return {
                ...state,
                resources:
                    state.resources !== [] &&
                    state.resources.filter(resource => resource.id !== payload),
                resource: {},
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
        case RESET_RESOURCES:
            return {
                ...state,
                resources: [],
            };
        case RESET_RESOURCE:
            return {
                ...state,
                resource: {},
            };
        default:
            return state;
    }
}

export default resourcesReducer;

