import {
    UPDATE_CONTENT_POINTERS,
    RESET_CONTENT_POINTERS,
    REMOVE_CONTENT_POINTERS,
} from '../actions/types';

const INITIAL_STATE = {
    content_pointers: [
        // space_content_id,
        // user_id,
        // first_name,
        // last_name,
        // color: HEX,
        // coordinates: [x,y]
    ],
};
const contentPointersReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case UPDATE_CONTENT_POINTERS: {
            //스페이스 컨텐트 정보
            const spaceContentID = payload.space_content_id;

            let updatedPointers;

            // 해당 포인터 존재 유무 확인
            const pointerIndex = state.content_pointers.findIndex(
                pointer => pointer.space_content_id === spaceContentID
            );

            if (pointerIndex === -1) {
                //포인터가 아직등록되지 않음
                updatedPointers = [
                    ...state.content_pointers, 
                    {...payload.pointer, space_content_id: spaceContentID}
                ];
            } else {
                // 포인터가 이미 존재
                //보낸유저 정보
                const userID = payload.pointer.user_id;

                updatedPointers = state.content_pointers.map(pointer => {
                    // pointer의 user_id로 업데이트할 users를 찾음
                    if (pointer.space_content_id === spaceContentID && pointer.user_id === userID) {
                        return {
                            ...pointer,
                            coordinates: payload.pointer.coordinates, // coordinates 업데이트
                        };
                    }
                    return pointer;
                })
            }

            // 새로운 state 구조 생성
            return {
                ...state,
                content_pointers: updatedPointers,
            };
        }

        case REMOVE_CONTENT_POINTERS: {
            const spaceContentID = payload.space_content_id;
            const userID = payload.pointer.user_id;

            const updatedPointers = state.content_pointers.filter(pointer => !(pointer.space_content_id === spaceContentID && pointer.user_id === userID));

            return {
                ...state,
                content_pointers: updatedPointers,
            };
        }

        case RESET_CONTENT_POINTERS: {
            return {
                ...state,
                content_pointers: [],
            };
        }

        default:
            return state;
    }
};

export default contentPointersReducer;
