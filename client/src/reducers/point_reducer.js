import {
    RESET_POINTER,
    UPDATE_CONTENT_POINTER,
    RESET_CONTENT_POINTER,
    RESET_USER_POINTER
} from '../actions/types';

const INITIAL_STATE = {
        //SPACE_CONTENT_ID: {
        //UID: {
//             first_name,
//             last_name,
//             color: HEX,
//             coordinates: [x,y]
        //}
        //}
};

const pointerReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case RESET_POINTER: {
            return INITIAL_STATE;
        }
        case UPDATE_CONTENT_POINTER: {
            const pointer = payload.pointer;
            const space_content_id = payload.space_content_id;
            const user_id = pointer.user_id;

            // console.log(JSON.stringify(state));

            return {
                ...state,
                [space_content_id]: {
                    [user_id]: {...pointer}
                },
            }
        }
        case RESET_CONTENT_POINTER: {
            const space_content_id = payload.space_content_id;

            return {
                ...state,
                [space_content_id]: {},
            }
        }
        case RESET_USER_POINTER: {
            const user_id = payload.user_id;
            let filteredPointers = state
            const filteredState = Object.keys(state).forEach((contentPointer) => {
                if(filteredPointers[contentPointer][user_id]){
                    delete filteredPointers[contentPointer][user_id]
                }
                console.log(filteredPointers)
            })

            return {
                ...filteredState,
            }
        }

        default:
            return state;
    }
};

export default pointerReducer;
