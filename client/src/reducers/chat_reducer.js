const initialState = {
    chats: [],
};

const chatReducer = (state = initialState, { type, payload }) => {
    switch (type) {
        case 'ADD_CHAT':
            let sender;
            if(payload.markdown === 'ali') {
                sender = {
                    first_name: 'Zinni',
                    last_name: 'Expert',
                    profile_url: 'zinni',
                };        
            } else {
                sender = payload.sender;
            }
            return {
                ...state,
                chats: [
                    ...state.chats,
                    {
                        id: payload.id,
                        sender,
                        message: payload.message,
                        timestamp: payload.time ? payload.time : new Date().getTime(),
                        is_read: payload.is_read ? true : false,
                        markdown: payload.markdown ?? null,
                    },
                ],
            };
        case 'READ_CHAT':
            if (payload.id) {
                return {
                    ...state,
                    chats: state.chats.map((chat) =>
                        chat.id === payload.id ? { ...chat, is_read: true } : chat
                    ),
                };
            } else {
                return {
                    ...state,
                    chats: state.chats.map((chat) => ({ ...chat, is_read: true })),
                };
            }
        case 'RESET_CHAT':
            return {
                ...state,
                chats: [],
            };
        default:
            return state;
    }
};

export default chatReducer;
