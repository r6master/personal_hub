import {
    FETCH_GROUP_DATA_REQUEST,
    FETCH_GROUP_DATA_SUCCESS,
    FETCH_GROUP_DATA_FAIL,
    SET_GROUP_ITEM,
    RESET_SELECTED_GROUP_ITEM,
    RESET_GROUP_DATA,
    ADD_GROUP,
    DELETE_GROUP
} from '../actions/types';

const INITIAL_STATE = {
    data: [],
    selected_group_item: {},
    is_fetching_data: false,
    error_msg: null,
  };

function groupReducer(state = INITIAL_STATE, { type, payload }) {
    switch (type) {
        case FETCH_GROUP_DATA_REQUEST:
        return {
            ...state,
            [`is_fetching_data`]: payload.fetching,
        };
        case FETCH_GROUP_DATA_SUCCESS:
        return {
            ...state,
            [`is_fetching_data`]: false,
            ['data']: payload.data,
            error_msg: null,
        };
        case FETCH_GROUP_DATA_FAIL:
        return {
            ...state,
            [`is_fetching_data`]: false,
            error_msg: payload.err,
        };
        case SET_GROUP_ITEM:
        return {
            ...state,
            selected_group_item: payload,
        };
        case RESET_SELECTED_GROUP_ITEM:
        return {
            ...state,
            selected_group_item: {},
        };
        case RESET_GROUP_DATA:
        const newStateObj = payload
            .map(n => ({ [`data`]: [] }))
            .reduce((acc, curr) => ({ ...acc, ...curr }), {});
        return {
            ...state,
            ...newStateObj,
        };
        case ADD_GROUP:
        return {
            ...state,
            [`data`]: [
            ...state[`data`],
            payload.data,
            ],
        };
        case DELETE_GROUP:
        return {
            ...state,
            [`data`]: state[
            `data`
            ].filter(data => data.id !== payload.id),
        };
        default:
        return state;
    }
}
  
  export default groupReducer;