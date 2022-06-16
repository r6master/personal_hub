import { SET_USERS, RESET_USERS } from '../actions/types';

const INITIAL_STATE = {
    users: [],
};

const usersReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case SET_USERS:
            return {
                ...state,
                users: payload,
            };
        case RESET_USERS:
            return {
                ...state,
                users: [],
            };
        default:
            return state;
    }
};

export default usersReducer;
