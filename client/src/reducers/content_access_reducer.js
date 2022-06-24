// import {
//     FETCH_CONTENT_ACCESS_FAIL,
//     FETCH_CONTENT_ACCESS_REQUEST,
//     FETCH_CONTENT_ACCESS_SUCCESS,
//     RESET_CONTENT_ACCESS,
// } from '../actions/types';

// const INITIAL_STATE = {
//     users: [],
//     is_fetching: false,
//     error_msg: '',
// };

// const contentAccessReducer = (state = INITIAL_STATE, { type, payload }) => {
//     switch (type) {
//         case FETCH_CONTENT_ACCESS_REQUEST:
//             return {
//                 ...state,
//                 is_fetching: payload,
//             };
//         case FETCH_CONTENT_ACCESS_SUCCESS:
//             return {
//                 ...state,
//                 users: payload.users,
//                 is_fetching: payload,
//                 error_msg: '',
//             };
//         case FETCH_CONTENT_ACCESS_FAIL:
//             return {
//                 ...state,
//                 users: [],
//                 is_fetching: false,
//                 error_msg: payload,
//             };
//         case RESET_CONTENT_ACCESS:
//             return INITIAL_STATE;
//         default:
//             return state;
//     }
// };

// export default contentAccessReducer;
