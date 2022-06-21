import { SET_USERS, RESET_USERS, UPDATE_USER } from '../actions/types';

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
        case UPDATE_USER: {
            let users = state.users.filter(element => element.id !== payload.id);
            users.push(payload);
            return {
                ...state,
                users: users,
            };
        }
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
