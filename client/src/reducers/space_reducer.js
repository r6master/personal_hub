import {
    ADD_SPACES,
    RESET_SPACES,
    SET_SPACE,
    RESET_SPACE,
    CHANGE_SPACE,
    REMOVE_SPACE_USER,
    RESET_SPACE_USERS,
    ADD_SPACE_CHAT,
    CONFIRM_SPACE_CHAT,
    RESET_SPACE_CHAT,
    UPDATE_SPACE_USER,
    UPDATE_SPACE_CONTENT,
    REMOVE_SPACE_CONTENT,
    SET_SPACE_WEB_RTC_OPTION,
    RESET_SPACE_WEB_RTC_OPTION,
    SET_SPACE_TOOL_BAR_OPTION,
    RESET_SPACE_TOOL_BAR_OPTION,
    UPDATE_SPACE_CONTENT_MARKUP,
    REMOVE_SPACE_CONTENT_MARKUP,
    RESET_SPACE_CONTENT_MARKUP,
    SET_SPACE_WEB_RTC_USER,
    RESET_SPACE_WEB_RTC_USERS,
    SET_WEBRTC_SOCKET_STATUS,
    ADD_SPACE_MEMO,
    UPDATE_SPACE_CONTENT_CONTROL,
    REMOVE_SPACE_CONTENT_CONTROL,
    RESET_SPACE_CONTENT_CONTROL,
    ADD_SPACE_PENDING_TRANSACTION,
    REMOVE_SPACE_PENDING_TRANSACTION,
    RESET_SPACE_PENDING_TRANSACTIONS,
} from '../actions/types';

const INITIAL_STATE = {
    spaces: [],
    space: {
        id: null,
        title: null,
        description: null,
        first_name: null,
        last_name: null,
        memos: [],
        isSpaceSocket: undefined,
        isWebRTCSocket: undefined,
    },
    webRTCOption: {
        isMic: true,
        isSound: true,
        isArCAM: false,
    },
    webRTCUsers: [],
    space_chat: {
        isNew: false,
        messages: [],
    },
    toolBarOption: {},
    pendingTransactions: {},
};

const spaceReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case ADD_SPACES:
            let spaces = [...state.spaces, ...payload];
            spaces = spaces.filter(
                (space, index, self) => index === self.findIndex(t => t.id === space.id),
            );
            return {
                ...state,
                spaces: spaces,
            };
        case RESET_SPACES:
            return {
                ...state,
                spaces: [],
            };
        case SET_SPACE:
            return {
                ...state,
                space: payload,
            };
        case CHANGE_SPACE:
            let space = state.space ? state.space : {};

            if (space === {}) {
                space = payload;
            } else {
                space = {
                    ...space,
                    id: payload.id,
                    title: payload.title,
                    description: payload.description,
                    first_name: payload.first_name,
                    last_name: payload.last_name,
                    contents: payload.contents,
                    memos: payload.memos,
                    isSpaceSocket:
                        payload.isSpaceSocket !== undefined
                            ? payload.isSpaceSocket
                            : space.isSpaceSocket,
                    isWebRTCSocket:
                        payload.isWebRTCSocket !== undefined
                            ? payload.isWebRTCSocket
                            : space.isWebRTCSocket,
                };
                if (space.users) {
                    let users = [];
                    space.users = space.users.map(item => {
                        if (item.id) {
                            return {
                                user_id: item.id,
                                email: item.email,
                                first_name: item.first_name,
                                last_name: item.last_name,
                                has_control: item.has_control,
                                is_owner: item.is_owner,
                                module_name: item.module_name,
                                profile_url: item.profile_url,
                                time_entry: item.time_entry,
                            };
                        }
                        return item;
                    });

                    payload.users.map(element => {
                        const duplCount = space.users.filter(
                            item => item.user_id === element.user_id,
                        ).length;
                        if (duplCount === 0) {
                            users.push(element);
                        }
                    });

                    space = {
                        ...space,
                        users: [...space.users, ...users],
                    };
                } else {
                    space = {
                        ...space,
                        users: payload.users,
                    };
                }
            }

            return {
                ...state,
                space: space,
            };

        case SET_WEBRTC_SOCKET_STATUS:
            return {
                ...state,
                space: { ...state.space, isWebRTCSocket: payload },
            };

        case UPDATE_SPACE_USER: {
            if (payload === undefined || !state.space) return;

            let users = state.space.users ? state.space.users : [];
            const isNew = users.findIndex(element => element.user_id === payload.user_id);

            if (payload.has_control) {
                users = users.map(element => {
                    element.has_control = false;
                    return element;
                });
            }

            if (isNew === -1) {
                users.push(payload);
            } else {
                users[isNew] = {
                    ...users[isNew],
                    ...payload,
                };
            }

            return {
                ...state,
                space: {
                    ...state.space,
                    users: users,
                },
            };
        }

        case REMOVE_SPACE_USER: {
            let space_user =
                state.space.users !== null
                    ? state.space.users.filter(element => element.user_id !== payload)
                    : null;
            return {
                ...state,
                space: {
                    ...state.space,
                    users: space_user,
                },
            };
        }
        case RESET_SPACE_USERS: {
            return {
                ...state,
                space: {
                    users: [],
                },
            };
        }

        case UPDATE_SPACE_CONTENT: {
            if (payload === undefined || !state.space) return;

            let space_contents = state.space.contents ? state.space.contents : [];
            space_contents = state.space.contents.map(element => {
                if (element.id !== payload.id) {
                    if (element.activate) {
                        element.activate = false;
                        return element;
                    }
                }
                return element;
            });

            const isNew = space_contents.findIndex(content => content.id === payload.id);
            if (isNew === -1) {
                space_contents.push(payload);
            } else {
                space_contents[isNew] = {
                    ...space_contents[isNew],
                    ...payload,
                };
            }

            return {
                ...state,
                space: {
                    ...state.space,
                    contents: space_contents,
                },
            };
        }

        case REMOVE_SPACE_CONTENT: {
            let space_contents =
                state.space.contents !== null
                    ? state.space.contents.filter(element => element.id !== payload)
                    : null;
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: space_contents,
                },
            };
        }

        case UPDATE_SPACE_CONTENT_MARKUP: {
            let contents = state.space.contents;
            const idx = contents.findIndex(element => element.id === payload.content_id);
            let content = contents[idx];

            let markups = content.markups
                ? content.markups.filter(element => element.id !== payload.id)
                : [];
            content = {
                ...content,
                markups: [...markups, payload],
            };
            contents[idx] = content;
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: contents,
                },
            };
        }

        case REMOVE_SPACE_CONTENT_MARKUP: {
            let contents = state.space.contents;
            const idx = contents.findIndex(element => element.id === payload.content_id);
            let content = contents[idx];
            let markups = content.markups.filter(element => element.id !== payload.id);
            content = {
                ...content,
                markups: markups,
            };
            contents[idx] = content;
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: contents,
                },
            };
        }

        case RESET_SPACE_CONTENT_MARKUP: {
            let contents = state.space.contents;
            const idx = contents.findIndex(element => element.id === payload);
            let content = contents[idx];
            content = {
                ...content,
                markups: [],
            };
            contents[idx] = content;
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: contents,
                },
            };
        }

        case UPDATE_SPACE_CONTENT_CONTROL: {
            let contents = state.space.contents;
            const idx = contents.findIndex(element => element.id === payload.content_id);
            let content = contents[idx];

            let controls = content.controls
                ? content.controls.filter(element => element.mode !== payload.mode)
                : [];
            content = {
                ...content,
                controls: [...controls, payload],
            };
            contents[idx] = content;
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: contents,
                },
            };
        }

        case REMOVE_SPACE_CONTENT_CONTROL: {
            let contents = state.space.contents;
            const idx = contents.findIndex(element => element.id === payload.content_id);
            let content = contents[idx];
            let controls = content.controls.filter(element => element.id !== payload.id);
            content = {
                ...content,
                controls: controls,
            };
            contents[idx] = content;
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: contents,
                },
            };
        }

        case RESET_SPACE_CONTENT_CONTROL: {
            let contents = state.space.contents;
            const idx = contents.findIndex(element => element.id === payload);
            let content = contents[idx];
            content = {
                ...content,
                controls: [],
            };
            contents[idx] = content;
            return {
                ...state,
                space: {
                    ...state.space,
                    contents: contents,
                },
            };
        }

        case RESET_SPACE:
            return {
                ...state,
                space: null,
            };
        case ADD_SPACE_CHAT:
            let result_chat = state.space_chat.messages;
            let message = payload;
            const userData = state.space.users.find(item => item.user_id === message.user_id);
            message['user_name'] =
                userData.first_name.charAt(0).toUpperCase() +
                userData.first_name.slice(1) +
                ' ' +
                userData.last_name.charAt(0).toUpperCase() +
                userData.last_name.slice(1);
            result_chat.push(payload);
            return {
                ...state,
                space_chat: {
                    isNew: true,
                    messages: result_chat,
                },
            };
        case CONFIRM_SPACE_CHAT:
            return {
                ...state,
                space_chat: {
                    ...state.space_chat,
                    isNew: false,
                },
            };
        case RESET_SPACE_CHAT:
            return {
                ...state,
                space_chat: {
                    isNew: false,
                    messages: [],
                },
            };

        case SET_SPACE_WEB_RTC_OPTION:
            return {
                ...state,
                webRTCOption: payload,
            };

        case RESET_SPACE_WEB_RTC_OPTION:
            return {
                ...state,
                webRTCOption: {
                    isMic: true,
                    isSound: true,
                    isArCAM: false,
                },
            };

        case SET_SPACE_TOOL_BAR_OPTION:
            return {
                ...state,
                toolBarOption: payload,
            };

        case RESET_SPACE_TOOL_BAR_OPTION:
            return {
                ...state,
                toolBarOption: {},
            };
        case SET_SPACE_WEB_RTC_USER: {
            let webRTCUser = state.webRTCUsers.find(element => element.user_id === payload.user_id);

            webRTCUser = {
                ...webRTCUser,
                ...payload,
            };

            let webRTCUsers = state.webRTCUsers.filter(
                element => element.user_id !== payload.user_id,
            );

            webRTCUsers.push(webRTCUser);
            return {
                ...state,
                webRTCUsers: webRTCUsers,
            };
        }

        case RESET_SPACE_WEB_RTC_USERS:
            return {
                ...state,
                webRTCUsers: [],
            };

        case ADD_SPACE_MEMO: {
            return {
                ...state,
                space: {
                    ...state.space,
                    memos: [payload, ...state.space.memos],
                },
            };
        }

        case ADD_SPACE_PENDING_TRANSACTION: {
            let transactions = state.pendingTransactions;
            let transaction = transactions[payload.transaction_id]
                ? transactions[payload.transaction_id]
                : [];
            transaction.push(payload);
            transactions[payload.transaction_id] = transaction;
            return {
                ...state,
                pendingTransactions: transactions,
            };
        }

        case REMOVE_SPACE_PENDING_TRANSACTION: {
            let transactions = state.pendingTransactions;
            delete transactions[payload.transaction_id];
            return {
                ...state,
                pendingTransactions: transactions,
            };
        }

        case RESET_SPACE_PENDING_TRANSACTIONS: {
            let transactions = {};

            return {
                ...state,
                pendingTransactions: transactions,
            };
        }

        default:
            return state;
    }
};

export default spaceReducer;
