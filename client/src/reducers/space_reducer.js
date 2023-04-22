import {
    SET_SPACE,
    RESET_SPACE,
    UPDATE_SPACE_USER,
    UPDATE_SPACE_LOCAL_DEVICE,
    SET_SPACE_CONTROLLER,
    REMOVE_SPACE_USER,
    UPDATE_SPACE_CONTENT,
    REMOVE_SPACE_CONTENT,
    SET_SPACE_ACTIVATED_CONTENT,
    RESET_SPACE_ACTIVATED_CONTENT,
    SET_SPACE_TOOL_BAR,
    RESET_SPACE_TOOL_BAR,
    SET_SPACE_CONTENT_CONTROL_PAGE,
    SET_SPACE_CONTENT_CONTROL_PAN,
    SET_SPACE_CONTENT_CONTROL_ZOOM,
    UPDATE_SPACE_CONTENT_MARKUP,
    REMOVE_SPACE_CONTENT_MARKUP,
    SET_CONTENT_MARK_UP_LASER,
    RESET_CONTENT_MARK_UP_LASER,
    CLEAN_SPACE_CONTENT_MARKUP,
    SET_SPACE_CONTENT_CONTROL_ISPLAY,
    SET_SPACE_CONTENT_CONTROL_TIMELINE,
    SET_SPACE_NOTES,
    UPDATE_SPACE_NOTE,
    UPDATE_SPACE_TEMP_NOTE,
    REMOVE_SPACE_TEMP_NOTE,
    UPDATE_SPACE_TEMP_SELECT_NOTE,
    REMOVE_SPACE_TEMP_SELECT_NOTE,
    UPDATE_SPACE_AGORA_USER,
    REMOVE_SPACE_AGORA_USER,
    UPDATE_SPACE_SPLIT_SCREEN,
    REMOVE_SPACE_SPLIT_SCREEN,
    SET_SPACE_CONTENT_IS_FOLLOW,
    REMOVE_SPACE_NOTE,
    UPDATE_SPACE_NOTE_READ,
    UPDATE_SPACE_NOTE_THREAD,
    UPDATE_SPACE_NOTE_THREAD_READ,
} from '../actions/types';

const INITIAL_STATE = {
    info: {
        id: null, //uuid
        title: null, //text
        description: null, //text
        address: null, //undefined
        privacyLevel: null, //uuid
        host: null, //uuid,
        privacyLevel: null,
        companyId: null,
    },
    users: {
        controller: null, //uuid
        attendees: {
            // id:{ // uuid
            //     info:{
            //         firstName,
            //         lastName,
            //         email,
            //         thumbnailUrl
            //     },
            //     status:{
            //         networkSpace:(connected | discronnected | connecting),
            //         networkWebrtc:(connected | discronnected | connecting),
            //         networkStream:(connected | discronnected | connecting),
            //         speaking: double,
            //         mute: bool,
            //         videoTrack: MediaStream,
            //         audioTrack: MediaStream
            //     }
            // }
        },
    },
    localDevice: {
        mic: {}, // object
        cam: {}, // object
        speaker: true, // bool
    },
    contents: [
        // {
        //     id: uuid,
        //     info: {
        //         type,
        //         title,
        //         description,
        //         url,
        //         thumbnailUrl,
        //     },
        //     subContents, //bundle, chapter,
        //     openBy: {
        //          id: uuid,
        //          name: text
        //     },
        //     isActivated: bool,
        //     control: {
        //         page,
        //         zoom,
        //         pan,
        //         isPlay,
        //         timeline
        //     },
        //     markups: [
        //         {
        //             id: uuid,
        //             type,
        //             page,
        //             data: {
        //                 points: [],
        //                 point: [],
        //                 x: double,
        //                 y: double,
        //                 pt, default 40pt
        //                 text: [],
        //                 page,
        //             },
        //             attribute: {
        //                 weight,
        //                 color,
        //                 align,
        //                 stamp,
        //             },
        //         },
        //     ],
        //     isFollow:true
        // },
    ],
    activatedContent: {
        space_content_id: null, //uuid
        info: {
            id: null, //uuid
            type: null, //text
            title: null, //text
            description: null, //text
            url: null, //text
            thumbnailUrl: null, //text
        },
        subContents: null, //bundle, chapter
        openBy: {
            id: null, //uuid
            name: null,
        },
        isActivated: false, //bool
        option: {
            //width,
            //height,
            //isAr
        },
        control: {
            page: 1,
            zoom: null,
            pan: {
                x: 0.5,
                y: 0,
            },
            isPlay: null,
            timeline: null,
        },
        markups: [
            // {
            //     id: uuid,
            //     type,
            //     page,
            //     data: {
            //         points: [],
            //         point: [],
            //         x: double,
            //         y: double,
            //         pt, //default 40pt
            //         text: [],
            //         page,
            //     },
            //     attribute: {
            //         weight,
            //         color,
            //         align,
            //         stamp,
            //     },
            // },
        ],
        tempData: {
            laser: {
                //page,
                //data
            },
            note: {
                //contentId,
                //url,
            },
            selectedObject: {
                selectedNote: {}, // object
                threadNote: {}, // object
            },
        },
        isFollow: true
    },
    toolbar: {
        mode: null, //text
        option: {
            // weight,
            // color,
            // plane_mode,
            // align,
            // stamp
        },
    },
    notes: [
        //     {
        //     id: null,
        //     title: null,
        //     description: null,
        //     timeCreated: null,
        //     url: null,
        //     openBy:{
        //         id: null,
        //         name: null
        //     },
        // }
    ],
    space_option: {},
    agora: {
        // agora_channel_name: text,
        // agora_appid: text,
        // uid: 0,
        // token: text
    },
};

const spaceReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case SET_SPACE:
            let activated = payload.contents?.find(el => el.isActivated === true);
            return {
                ...state,
                ...payload,
                activatedContent: activated ? activated : {},
            };

        case RESET_SPACE:
            return INITIAL_STATE;

        case SET_SPACE_CONTROLLER: {
            return {
                ...state,
                users: {
                    ...state.users,
                    controller: payload,
                },
            };
        }

        case UPDATE_SPACE_LOCAL_DEVICE: {
            let device = state.localDevice;
            device.speaker = payload;
            return {
                ...state,
                localDevice: device,
            };
        }

        case UPDATE_SPACE_USER: {
            let users = state.users;
            let key = Object.keys(payload)[0];
            users.attendees = {
                ...users.attendees,
                [key]: {
                    ...users.attendees[key],
                    ...payload[key],
                },
            };

            return {
                ...state,
                users: users,
            };
        }

        case REMOVE_SPACE_USER: {
            let users = state.users;
            delete users.attendees[payload];

            return {
                ...state,
                users: users,
            };
        }

        case UPDATE_SPACE_CONTENT: {
            let contents = state.contents ? state.contents : [];
            contents = contents.map(element => {
                if (element.info.id !== payload.info.id) {
                    if (element.isActivated) {
                        element.isActivated = false;
                        return element;
                    }
                }
                return element;
            });

            const isNew = contents.findIndex(content => content.info.id === payload.id);
            if (isNew === -1) {
                contents.push(payload);
                return {
                    ...state,
                    contents: contents,
                    activatedContent: payload,
                };
            } else {
                contents[isNew] = {
                    ...contents[isNew],
                    ...payload,
                };
                return {
                    ...state,
                    contents: contents,
                    activatedContent: contents[isNew],
                };
            }
        }

        case REMOVE_SPACE_CONTENT: {
            const activateContent = state.contents.find(
                element => element.info.id === payload && element.isActivated === true,
            );

            let contents =
                state.contents !== null
                    ? state.contents.filter(element => element.info.id !== payload)
                    : null;

            if (activateContent || contents[contents.length - 1]) {
                let last_content = {}
                if(!contents[contents.length - 1]){
                    last_content = {}
                }
                else{
                    last_content = { ...contents[contents.length - 1], isActivated: true };
                }
                
                contents =
                    contents !== null
                        ? contents.filter(
                              element => element.info.id !== contents[contents.length - 1].info.id,
                          )
                        : null;

                contents = last_content !== {} ? [...contents, last_content] : [];
                return {
                    ...state,
                    contents: contents,
                    activatedContent: last_content,
                };
            }
            
            return {
                ...state,
                contents: contents,
                activatedContent: INITIAL_STATE.activatedContent,
            };
        }

        case SET_SPACE_ACTIVATED_CONTENT: {
            let contents = state.contents ? state.contents : [];

            contents = contents.map(element => {
                if (element.info.id !== payload.id) {
                    if (element.isActivated) {
                        element.isActivated = false;
                        return element;
                    }
                }
                return element;
            });

            const isNew = contents.findIndex(content => content.info.id === payload.info.id);
            if (isNew === -1) {
                contents.push(payload);
            } else {
                contents[isNew] = {
                    ...contents[isNew],
                    isActivated: true,
                };
            }

            return {
                ...state,
                contents: contents,
                activatedContent: contents[isNew],
            };
        }

        case RESET_SPACE_ACTIVATED_CONTENT: {
            let contents = state.contents ? state.contents : [];
            contents = contents.map(element => {
                if (element.isActivated) {
                    element.isActivated = false;
                    return element;
                }
                return element;
            });

            return {
                ...state,
                contents: contents,
                activatedContent: INITIAL_STATE.activatedContent,
            };
        }

        case SET_SPACE_TOOL_BAR:
            return {
                ...state,
                toolbar: payload,
            };

        case RESET_SPACE_TOOL_BAR:
            return {
                ...state,
                toolbar: INITIAL_STATE.toolbar,
            };

        case SET_SPACE_CONTENT_CONTROL_PAGE: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.info.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                control: {
                    ...contents[idx].control,
                    page: payload.page,
                },
            };

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.id) {
                activatedContent = {
                    ...contents[idx],
                    control: {
                        ...contents[idx].control,
                        page: payload.page,
                    },
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case SET_SPACE_CONTENT_CONTROL_PAN: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.info.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                control: {
                    ...contents[idx].control,
                    pan: payload.pan,
                },
            };

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.id) {
                activatedContent = {
                    ...contents[idx],
                    control: {
                        ...contents[idx].control,
                        pan: payload.pan,
                    },
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case SET_SPACE_CONTENT_CONTROL_ZOOM: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.info.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                control: {
                    ...contents[idx].control,
                    zoom: payload.zoom,
                },
            };

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.id) {
                activatedContent = {
                    ...contents[idx],
                    control: {
                        ...contents[idx].control,
                        zoom: payload.zoom,
                    },
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case SET_SPACE_CONTENT_CONTROL_ISPLAY: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.info.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                info: {
                    ...contents[idx].info,
                    url: payload.url,
                },
                control: {
                    ...contents[idx].control,
                    isPlay: payload.isPlay,
                },
            };

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.id) {
                activatedContent = {
                    ...contents[idx],
                    info: {
                        ...contents[idx].info,
                        url: payload.url,
                    },
                    control: {
                        ...contents[idx].control,
                        isPlay: payload.isPlay,
                    },
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case SET_SPACE_CONTENT_CONTROL_TIMELINE: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.info.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                control: {
                    ...contents[idx]?.control,
                    isPlay: payload.isPlay,
                    timeline: payload.timeline,
                },
            };

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.id) {
                activatedContent = {
                    ...contents[idx],
                    control: {
                        ...contents[idx].control, 
                        isPlay: payload.isPlay,
                        timeline: payload.timeline,
                    },
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case UPDATE_SPACE_CONTENT_MARKUP: {
            if (!payload || !payload.content_id) return;
            let contents = state.contents;
            const idx = contents.findIndex(element => element.info.id === payload.content_id);
            let content = contents[idx];

            let markups = content.markups
                ? content.markups.filter(element => element.id !== payload.id)
                : [];
            content = {
                ...content,
                markups: [...markups, payload],
            };
            contents[idx] = content;

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.content_id) {
                activatedContent = {
                    ...content,
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case REMOVE_SPACE_CONTENT_MARKUP: {
            let contents = state.contents;
            const idx = contents.findIndex(element => element.info.id === payload.content_id);
            let content = contents[idx];
            let markups = content.markups.filter(element => element.id !== payload.id);
            content = {
                ...content,
                markups: markups,
            };
            contents[idx] = content;

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.content_id) {
                activatedContent = {
                    ...content,
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case CLEAN_SPACE_CONTENT_MARKUP: {
            let contents = state.contents;
            const idx = contents.findIndex(element => element.id === payload);
            let content = contents[idx];
            content = {
                ...content,
                markups: [],
            };
            contents[idx] = content;

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.content_id) {
                activatedContent = {
                    ...content,
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case SET_CONTENT_MARK_UP_LASER: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.info.id === payload.content_id);
            if (!contents[idx]) return state;
            contents[idx].tempData = contents[idx].tempData ? contents[idx].tempData : {};
            contents[idx] = {
                ...contents[idx],
                tempData: {
                    ...contents[idx].tempData,
                    laser: {
                        page: payload.page,
                        data: payload.data,
                    },
                },
            };

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.content_id) {
                activatedContent = {
                    ...contents[idx],
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case RESET_CONTENT_MARK_UP_LASER: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.info.id === payload.content_id);
            contents[idx].tempData = contents[idx].tempData ? contents[idx].tempData : {};
            contents[idx] = {
                ...contents[idx],
                tempData: {
                    ...contents[idx].tempData,
                    laser: null,
                },
            };

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.content_id) {
                activatedContent = {
                    ...contents[idx],
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case SET_SPACE_CONTENT_IS_FOLLOW: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                isFollow: payload.isFollow
            };

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.id === payload.id) {
                activatedContent = {
                    ...contents[idx],
                    isFollow: payload.isFollow
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case SET_SPACE_NOTES: {
            return {
                ...state,
                notes: payload,
            };
        }

        case UPDATE_SPACE_NOTE: {
            let notes = state.notes ? state.notes : [];
            const idx = notes.findIndex(content => content.id === payload.id);
            if (idx === -1) {
                notes.unshift(payload);
                return {
                    ...state,
                    notes: [...notes],
                };
            } else {
                notes[idx] = {
                    ...notes[idx],
                    ...payload,
                };
                return {
                    ...state,
                    notes: [...notes],
                };
            }
        }

        case REMOVE_SPACE_NOTE : {
            let notes = state.notes;
            notes = notes.filter(el => el.id !== payload.id);
            return {
                ...state,
                notes: notes,
            }
        }

        case UPDATE_SPACE_NOTE_READ: {
            let notes = state.notes;
            for (let noteId of payload) {
                const idx = notes.findIndex(el => el.id === noteId);
                notes[idx] = {
                    ...notes[idx],
                    isRead: true,
                };
            }
            return {
                ...state,
                notes: [...notes],
            }
        }

        case UPDATE_SPACE_NOTE_THREAD: {
            let notes = state.notes;
            const idx = notes.findIndex(el => el.id === payload.noteItemId);
            notes[idx] = {
                ...notes[idx],
                thread: {
                    ...notes[idx].thread,
                    data : [...notes[idx].thread.data, {...payload}],
                    count: parseInt(notes[idx].thread.count) + 1,
                    count_unread: parseInt(notes[idx].thread.count_unread) + 1,
                }
            }
            return {
                ...state,
                notes: [...notes],
            }

        }

        case UPDATE_SPACE_NOTE_THREAD_READ : {
            let notes = state.notes;
            let idx = notes.findIndex(el => el.id === payload);
            let threads = notes[idx].thread.data;
            for (let i in threads) {
                threads[i] = {...threads[i], isRead : true};
            }
            notes[idx] = {
                ...notes[idx],
                thread: {
                    ...notes[idx].thread,
                    data: [...threads],
                    count: notes[idx].thread.count,
                    count_unread: 0,
                }
            }
            return {
                ...state,
                notes : [...notes],
            }
        }

        case UPDATE_SPACE_TEMP_NOTE: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.info.id === payload.contentId);
            contents[idx].tempData = contents[idx].tempData ? contents[idx].tempData : {};
            contents[idx] = {
                ...contents[idx],
                tempData: {
                    ...contents[idx].tempData,
                    note: {
                        contentId: payload.imageContentId,
                        url: payload.url,
                    },
                },
            };

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.contentId) {
                activatedContent = {
                    ...contents[idx],
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: [...contents],
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: [...contents],
                };
            }
        }

        case UPDATE_SPACE_AGORA_USER: {
            let users = state.agora.users ? state.agora.users : {};
            let key = Object.keys(payload)[0];
            for (let key of Object.keys(users)) {
                if (users[key] === payload[key]) {
                    delete users[key];
                }
            }
            users = {
                ...users,
                [key]: {
                    ...users[key],
                    ...payload[key],
                },
            };

            return {
                ...state,
                agora: {
                    ...state.agora,
                    users: users,
                },
            };
        }

        case REMOVE_SPACE_AGORA_USER: {
            let users = state.agora.users;
            delete users[payload];

            return {
                ...state,
                agora: {
                    ...state.agora,
                    users: users,
                },
            };
        }

        case REMOVE_SPACE_TEMP_NOTE: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.info.id === payload.contentId);
            delete contents[idx]?.tempData.note;
            return {
                ...state,
                contents: contents
            }
        }

        case UPDATE_SPACE_TEMP_SELECT_NOTE: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.info.id === payload.contentId);
            contents[idx].tempData = contents[idx].tempData ? contents[idx].tempData : {};
            let selectedNote = payload.selectedNote;
            let threadNote = payload.threadNote;
            if (selectedNote === undefined) {
                selectedNote = contents[idx].tempData?.selectedObject?.selectedNote;
            }
            if (threadNote === undefined) {
                threadNote = contents[idx].tempData?.selectedObject?.threadNote;
            }
            contents[idx] = {
                ...contents[idx],
                tempData: {
                    ...contents[idx].tempData,
                    selectedObject: {
                        selectedNote: selectedNote,
                        threadNote: threadNote
                    },
                },
            };

            let activatedContent = null;
            if (state.activatedContent && state.activatedContent.info.id === payload.contentId) {
                activatedContent = {
                    ...contents[idx],
                };
            }

            if (activatedContent) {
                return {
                    ...state,
                    contents: contents,
                    activatedContent: activatedContent,
                };
            } else {
                return {
                    ...state,
                    contents: contents,
                };
            }
        }

        case REMOVE_SPACE_TEMP_SELECT_NOTE: {
            let contents = state.contents;
            const idx = contents.findIndex(content => content.id === payload.contentId);
            delete contents[idx]?.tempData?.selectedObject;
            return {
                ...state,
                contents: contents,
            }
        }

        case UPDATE_SPACE_SPLIT_SCREEN: {
            // let split_screen = state.space_option?.split_screen;
            return {
                ...state,
                space_option: {
                    split_screen: payload,
                },
            };
        }
        case REMOVE_SPACE_SPLIT_SCREEN: {
            let split_option = state.space_option;
            delete split_option['split_screen'];
        }

        default:
            return state;
    }
};

export default spaceReducer;
