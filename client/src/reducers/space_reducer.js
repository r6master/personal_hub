import {
    SET_SPACE,
    RESET_SPACE,
    UPDATE_SPACE_USER,
    UPDATE_SPACE_INFO,
    UPDATE_SPACE_LOCAL_DEVICE,
    SET_SPACE_CONTROLLER,
    REMOVE_SPACE_USER,
    UPDATE_SPACE_CONTENT,
    REMOVE_SPACE_CONTENT,
    SET_SPACE_ACTIVATED_CONTENT,
    RESET_SPACE_ACTIVATED_CONTENT,
    SET_REARRANGE_STATUS,
    RESET_REARRANGE_STATUS,
    SET_SPACE_TOOL_BAR,
    RESET_SPACE_TOOL_BAR,
    SET_SPACE_CONTENT_CONTROL_PAGE,
    SET_SPACE_CONTENT_CONTROL_PAN,
    SET_SPACE_CONTENT_CONTROL_ZOOM,
    UPDATE_SPACE_CONTENT_POINTER,
    UPDATE_SPACE_CONTENT_MARKUP,
    REMOVE_SPACE_CONTENT_MARKUP,
    SET_CONTENT_MARK_UP_LASER,
    RESET_CONTENT_MARK_UP_LASER,
    CLEAN_SPACE_CONTENT_MARKUP,
    SET_SPACE_CONTENT_CONTROL_ISPLAY,
    SET_SPACE_CONTENT_CONTROL_TIMELINE,
    SET_SPACE_CONTENT_IS_FOLLOW,
    SET_SPACE_NOTES,
    UPDATE_SPACE_NOTE,
    UPDATE_SPACE_TEMP_NOTE,
    REMOVE_SPACE_NOTE,
    UPDATE_SPACE_NOTE_READ,
    UPDATE_SPACE_NOTE_THREAD,
    UPDATE_SPACE_NOTE_THREAD_READ,
    RESET_SPACE_TEMP_NOTE,
    SET_SPACE_SELECTED_NOTE,
    RESET_SPACE_SELECTED_NOTE,
    UPDATE_SPACE_USER_WEBRTC_UID,
    UPDATE_SPACE_PLAY_SOUND,
    UPDATE_SPACE_USER_MUTE,
    INIT_SPACE_ATTENDEE_STATUS,
    UPDATE_SPACE_USER_VOLUME,
    UPDATE_SPACE_USER_WEBRTC_TRACK,
    RESET_SPACE_USER_WEBRTC,
    SET_SOCKET_CONNECTION_STATUS,
    SET_AGORA_CONNECTION_STATUS,
    WINDOW_ADD,
    WINDOW_RESIZE,
    WINDOW_SWAP,
    WINDOW_ACTIVATE,
    WINDOW_REMOVE,
    WINDOW_CONTENT_REMOVE,
    SET_SCREEN_LOADING_STATUS,
    SET_SPACE_SELECTED_DEVICE_ID,
    SET_VIDEO_SOURCE,
    TOGGLE_AR,
    COMMAND_RESET,
    SET_STREAMING_AVAILABILITY,
    IS_MIRROR_MODE,
    SET_SPACE_CAPTURED_CONTENT,
} from '../actions/types';

const INITIAL_STATE = {
    status: {
        is_screen_loading: null,
        is_socket_connected: false,
        is_agora_connected: null, //null:webrtc init 안됨, false: webrtc 연결안됨, true: webrtc 연결됨
        is_streaming_available: false,
        is_play_sound: true,
    },
    info: {
        id: null, //uuid
        title: null, //text
        description: null, //text
        address: null, //undefined
        privacy_level: null, //uuid
        company_id: null,
    },
    host: null,
    controller: null,
    active_content: null,
    captured_content: null,
    attendees: {
        //USER_ID: {
            //info:{id, first_name, last_name, email, profile_url}
            //time_entry,
            //module_name
        //}
    },
    attendees_status: {
        //USER_ID: {
            //mute: bool
            //mic_volume: int
        // }
    },
    webrtc_sessions: {
        //USER_ID: {
            //uid:int,
            //video_track: {}
            //audio_track: {}
        // }
    },
    local_device: {
        video_source: null, //캠영상인지 화면공유영상인지 구분 (camera || screen_share)
        selected_cam: null, //id
        selected_mic: null, //id
        mic: [
            // {deviceId,label:''}
        ], // array
        cam: [
            // {deviceId,label:''}
        ], // array
        speaker: true, // bool
    },
    command: null,  //store latest socket event name
    contents: [
        // {
        //     space_content_id: uuid, //space_content table에 등록된 고유 id
        //     info: {
        //         id: uuid, //space_content table에 등록된 고유 id
        //         content_id: uuid, //original resource id
        //         type: text,
        //         title: text,
        //         description: text,
        //         url: text,
        //         thumbnail_url: text,
        //         extension
        //     },
        //     option:{
        //         //content에 따라 상이
        //         width: integer,
        //         height: integer,
        //         is_ar_on: bool
        //     }
        //     sub_contents:[],
        //     open_by: {
        //         id: uuid,
        //         first_name: text
        //         last_name: text,
        //         email,
        //         profile_url
        //     },
        //     control: {
        //         page: integer,
        //         zoom: double,
        //         pan:{
        //           x: double,
        //           y: double
        //         },
        //         is_play: bool,
        //         timeline: string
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
        //     pointers: {
        //          USER_ID: {
        //              first_name,
        //              last_name,
        //              color,
        //              coordinates:[x,y]
        //          }
        //     ]
        // }
    ],
    rearrange_status: null,
    notes: {
        temp_data: {},
        selected_note: {},
        data: [],
    },
    space_option: {
        window_info: {
            // target_window: int,
            // active_window: int,
            // windows:{
            //     [WINDOW_INDEX]:{ratio:float}
            // }
        },
    },
    agora: {
        //agora_appid
        //agora_channel_name
        //token
        //uid
        //zinnospace_userid
    },
    toolbar: {
        type: null, //text
        option: {
            // weight,
            // color,
            // plane_mode,
            // align,
            // stamp
        },
    },
};

const spaceReducer = (state = INITIAL_STATE, { type, payload }) => {
    // console.log(`${type}: ${JSON.stringify(payload)}`);
    switch (type) {
        case SET_SCREEN_LOADING_STATUS: {
            return {
                ...state,
                status: {
                    ...state.status,
                    is_screen_loading: payload,
                },
            };
        }

        case SET_SOCKET_CONNECTION_STATUS: {
            return {
                ...state,
                status: {
                    ...state.status,
                    is_socket_connected: payload,
                },
            };
        }

        case SET_AGORA_CONNECTION_STATUS: {
            return {
                ...state,
                status: {
                    ...state.status,
                    is_agora_connected: payload,
                },
            };
        }

        case SET_SPACE: {
            for (let key in payload.contents) {
                payload.contents[key].is_follow = true;
            }

            let attendees_status = state.attendees_status

            //mic 초기화
            if(payload.attendees) {}
            const userIDs = Object.keys(payload.attendees)
            for(let i=0; i<userIDs.length; i++) {
                attendees_status[userIDs[i]] = { mute: false, mic_volume: 0 };
            }

            return {
                ...state,
                ...attendees_status,
                ...payload,
            };
        }

        case RESET_SPACE: {
            console.log('RESET_SPACE', INITIAL_STATE)

            //FIXME: space reset할때 local_device가 초기화 되지 않는 버그 대응. 원인을 찾아 근본적으로 해결 필요
            INITIAL_STATE.local_device = {
                video_source: null, 
                selected_cam: null, 
                selected_mic: null, 
                mic: [], 
                cam: [], 
                speaker: true
            }
            return INITIAL_STATE;
        }

        case SET_STREAMING_AVAILABILITY: {
            //set state that state.status.is_streaming_available according to payload

            if(payload !== null) {
                return {
                    ...state,
                    status: {
                        ...state.status,
                        is_streaming_available: payload,
                    },
                };
            } else {
                return state;
            }
        }

        case SET_SPACE_CONTROLLER: {
            return {
                ...state,
                controller: payload,
            };
        }

        case UPDATE_SPACE_LOCAL_DEVICE: {
            let device = {...state.local_device}; // create a new copy of the object

            switch (payload.deviceType) {
                case 'camera':
                    device = {...device, cam:payload.data};
                  break;
                case 'mic':
                    device = {...device, mic:payload.data};
                  break;
                default:
                    return {
                        ...state,
                        local_device: device,
                    };
              }
              
            // device.speaker = payload.data;
            return {
                ...state,
                local_device: device,
            };
        }

        case SET_SPACE_SELECTED_DEVICE_ID: {
            let device = {...state.local_device}; // create a new copy of the object

            switch (payload.deviceType) {
                case 'camera':
                    device = {...device, selected_cam: payload.data.deviceId ? payload.data.deviceId : device.selected_cam};
                    break;
                case 'mic':
                    device = {...device, selected_mic: payload.data.deviceId ? payload.data.deviceId : device.selected_mic};
                    break;
                case 'speaker':
                    device = {...device, speaker: payload.data};
                    break;
                default:
                    break;
            }
            return {
                ...state,
                local_device: device,
            };
        }

        case SET_VIDEO_SOURCE: {
            let device = {...state.local_device};

            device = {...device, video_source: payload ? payload.toLocaleLowerCase() : null};

            return {
                ...state,
                local_device: device,
            };
        }

        case UPDATE_SPACE_USER: {
            let attendees = state.attendees;
            let key = Object.keys(payload)[0];
            attendees = {
                ...attendees,
                [key]: {
                    ...attendees[key],
                    ...payload[key],
                },
            };

            return {
                ...state,
                attendees: attendees,
            };
        }

        case UPDATE_SPACE_INFO: {
            //update state.info using payload

            return {
                ...state,
                info: {
                    ...state.info,
                    ...payload,
                },
            };
        }

        case REMOVE_SPACE_USER: {
            let attendees = {...state.attendees};
            delete attendees[payload];

            return {
                ...state,
                attendees: attendees,
            };
        }

        case INIT_SPACE_ATTENDEE_STATUS: {
            const { user_id, mute } = payload;
            let attendees_status = state.attendees_status;
            let prevMute

            // mute가 null이면 기존의 mute값으로 지정
            if(mute === null){
                prevMute = attendees_status[user_id].mute
            }
            //init state.attendees_status[USER_ID] using key from payload
            

            attendees_status = {
                ...attendees_status,
                [user_id]: {
                    mute: prevMute !== undefined ? prevMute : mute,
                    mic_volume: 0,
                },
            };

            return {
                ...state,
                attendees_status: attendees_status,
            };
        }
        case UPDATE_SPACE_PLAY_SOUND: {
            //update state.status.is_play_sound according to payload
            return {
                ...state,
                status: {
                    ...state.status,
                    is_play_sound: payload,
                },
            };
        }
        case UPDATE_SPACE_USER_MUTE: {
            const { user_id, mute } = payload;
            if(user_id) {
                //update state.attendees_status[userID].status.mute according to payload
                let attendees_status = state.attendees_status;
                attendees_status = {
                    ...attendees_status,
                    [user_id]: {
                        ...attendees_status[user_id],
                        mute: mute,
                    },
                };

                return {
                    ...state,
                    attendees_status: attendees_status,
                };
            } else {
                return state;
            }
        }
        case UPDATE_SPACE_USER_VOLUME: {
            const { user_id, volume } = payload;
            if(user_id) {
                //update state.attendees_status[userID].volume according to payload
                let attendees_status = state.attendees_status;
                attendees_status = {
                    ...attendees_status,
                    [user_id]: {
                        ...attendees_status[user_id],
                        mic_volume: volume,
                    },
                };

                return {
                    ...state,
                    attendees_status: attendees_status,
                };
            } else {
                return state;
            }
        }
        case UPDATE_SPACE_USER_WEBRTC_TRACK: {
            //payload = {userID, uid, audioTrack, videoTrack}
            let userID = null;
            if (!payload.user_id && payload.uid) {
                //사용자 정보가 아고라 uid로 전달된 경우
                const uid = payload.uid;
                const attendeeIDs = Object.keys(state.webrtc_sessions);
    
                for (let i = 0; i < attendeeIDs.length; i++) {
                    const tmpUserID = attendeeIDs[i];
                    const agoraInfo = state.webrtc_sessions[tmpUserID];
    
                    if (agoraInfo.uid === uid) {
                        userID = tmpUserID;
                    }
                }
            } else {
                userID = payload.userID;
            }

            if(!userID) return state;

            let agoraInfos;

            if(payload.audioTrack || payload.audioTrack === null) {
                agoraInfos = {
                    ...state.webrtc_sessions,
                    [userID]: {
                        ...state.webrtc_sessions[userID],
                        audio_track: payload.audioTrack ? payload.audioTrack : null
                    }
                };
                console.log(`UPDATE_SPACE_USER_WEBRTC_TRACK ${userID}'s audio`);
            }
            if(payload.videoTrack || payload.videoTrack === null) {
                agoraInfos = {
                    ...state.webrtc_sessions,
                    [userID]: {
                        ...state.webrtc_sessions[userID],
                        video_track: payload.videoTrack ? payload.videoTrack : null
                    }
                };
                console.log(`UPDATE_SPACE_USER_WEBRTC_TRACK ${userID}'s video`);
            }

            return {
                ...state,
                webrtc_sessions: agoraInfos,
            };
        }

        case UPDATE_SPACE_USER_WEBRTC_UID: {
            //payload = {user_id, uid}
            const userID = payload.user_id;
            const uid = payload.uid;

            console.log(`UPDATE_SPACE_USER_WEBRTC_UID  ${userID}: ${payload.uid}`);

            let agoraInfos = state.webrtc_sessions;

            agoraInfos = {
                ...agoraInfos,
                [userID]: {
                    ...agoraInfos[userID],
                    uid: uid
                },
            };

            return {
                ...state,
                webrtc_sessions: agoraInfos,
            };
        }
    
        case RESET_SPACE_USER_WEBRTC: {
            console.log('RESET_SPACE_USER_WEBRTC' + JSON.stringify(payload));

            const targetUID = Object.keys(payload)[0];
            
            //make a logic to update state.attendees[uid].webrtd.uid
            let agoraInfos = state.webrtc_sessions;

            if(!agoraInfos[targetUID]) return state;

            agoraInfos = {
                ...agoraInfos,
                [targetUID]: {},
            };

            return {
                ...state,
                webrtc_sessions: agoraInfos,
            };
        }

        case UPDATE_SPACE_CONTENT: {
            let contents = state.contents ? state.contents : [];

                if(payload.target_window === 0 || payload.target_window === 1){
                    delete payload['target_window']
                }

            contents = [...contents, payload]

            // update_space_content는 open된 content의 정보만 contents에 추가해주는 역할 
            return {
                ...state,
                contents: contents,
                space_option: {
                    ...state.space_option,
                },
            };
        }

        case REMOVE_SPACE_CONTENT: {
            const closeingContent = state.contents.filter(element => element.info.id === payload.space_content_id);
            if(closeingContent.length !== 0){
                //console.log('STATE: REMOVE_SPACE_CONTENT');
                //remove content
                let remainingContents = state.contents.filter(element => element.info.id !== payload.space_content_id);
                let activateContent = null;
                let windowInfo 
                //check if the closing content is active content
                if (remainingContents.length > 0) {
                    if (payload.space_content_id == state.active_content) {
                        // activateContent = remainingContents[remainingContents.length - 1].info.id;
                        activateContent = null;
                    } else {
                        activateContent = state.active_content;
                    }
                }

                if(payload.target_window !== null){
                    windowInfo = {
                        ...state.space_option.window_info,
                        contents : {...state.space_option.window_info.contents,
                        [payload.target_window] : null
                    },
                        target_window: payload.target_window,
                    }
                } else {
                    windowInfo = {
                        ...state.space_option.window_info,   
                    }
                }
                
                //캠 컨텐트가 로컬 캠이라면
                if(closeingContent[0].info.type === 'camera' && closeingContent[0].open_by.id === state.agora.zinnospace_userid) {
                    return {
                        ...state,
                        contents: remainingContents,
                        active_content: activateContent,
                        space_option: {
                            ...state.space_option,
                            window_info: windowInfo,
                        },
                        local_device: {
                            ...state.local_device,
                            video_source: null,
                        },
                    };
                    
                } else {
                    return {
                        ...state,
                        contents: remainingContents,
                        active_content: activateContent,
                        space_option: {
                            ...state.space_option,
                            window_info: windowInfo,
                        },
                    };
                }
            } else {
                return state;
            }
        }

        case SET_SPACE_CAPTURED_CONTENT: {
            return {
                ...state,
                captured_content: payload
            }
        
        }

        case SET_SPACE_ACTIVATED_CONTENT: {
            //console.log('STATE: SET_SPACE_ACTIVATED_CONTENT');
            let targetWindow 
            let windowContents = state.space_option.window_info?.contents;
         if(windowContents){
             targetWindow = Object.keys(windowContents).findIndex(windowContent => windowContents[windowContent]  === payload?.space_content_id);
         }

            if(targetWindow === -1 && payload.target_window === undefined) {
                targetWindow = state.space_option.window_info.active_window
            } else if (payload.target_window || payload.target_window === 0) {
                targetWindow = payload?.target_window
            }
             
                return {
                    ...state,
                    active_content: payload?.space_content_id,
                    space_option: {
                        ...state.space_option,
                        window_info: {
                            ...state.space_option.window_info,
                            target_window: targetWindow,
                            active_window: targetWindow,
                            contents: {
                                ...state.space_option.window_info?.contents,
                                [targetWindow]: payload?.space_content_id,
                            },
                        },
                    },
                };
            


            // return {
            //     ...state,
            //     active_content: payload?.info.id,
            //     space_option: {
            //         ...state.space_option,
            //         window_info: {
            //             ...state.space_option.window_info,
            //             target_window: targetWindow,
            //             active_window: targetWindow,
            //             // target_window: payload.target_window,
            //             // active_window: payload.target_window,
            //         },
            //     },
            // };
        }

        case RESET_SPACE_ACTIVATED_CONTENT: {
            return {
                ...state,
                active_content: INITIAL_STATE.active_content,
            };
        }

        case SET_REARRANGE_STATUS: {
            //console.log(`REARRANGE: ${payload}->${state.rearrange_status}`);
            let rearrange_status = payload;
            return {
                ...state,
                rearrange_status,
            };
        }

        case RESET_REARRANGE_STATUS: {
            return {
                ...state,
                rearrange_status: INITIAL_STATE.rearrange_status,
            };
        }

        case COMMAND_RESET: {
            return {
                ...state,
                command: null,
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
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(content => content.info.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                control: {
                    ...contents[idx].control,
                    page: payload.page,
                },
            };

            return {
                ...state,
                contents: contents,
            };
        }

        case SET_SPACE_CONTENT_CONTROL_PAN: {
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(content => content.info.id === payload.id);
            if (!contents[idx]) return state;
            if(payload.current_page) contents[idx].current_page = payload.current_page
            
            contents[idx] = {
                ...contents[idx],
                control: {
                    ...contents[idx].control,
                    pan: payload.pan,
                    sync_ratio: payload.sync_ratio,
                },
            };

            return {
                ...state,
                contents: contents,
            };
        }

        case SET_SPACE_CONTENT_CONTROL_ZOOM: {
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(content => content.info.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                control: {
                    ...contents[idx].control,
                    zoom: payload.zoom,
                },
            };

            return {
                ...state,
                contents: contents,
            };
        }

        case SET_SPACE_CONTENT_CONTROL_ISPLAY: {
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(content => content.info.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                info: {
                    ...contents[idx].info,
                    url: payload.url,
                },
                control: {
                    ...contents[idx].control,
                    is_play: payload.is_play,
                },
            };

            return {
                ...state,
                contents: contents,
            };
        }

        case SET_SPACE_CONTENT_CONTROL_TIMELINE: {
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(content => content.info.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                control: {
                    ...contents[idx]?.control,
                    is_play: payload.is_play,
                    timeline: payload.timeline,
                },
            };

            return {
                ...state,
                contents: contents,
            };
        }

        case UPDATE_SPACE_CONTENT_POINTER: {
            if (!payload || !payload.space_content_id) return state;

            // 컨텐트 존재 유무 확인
            const contentIndex = state.contents.findIndex(element => element.info.id === payload.space_content_id);
            if(contentIndex < 0) return state;

            //보낸유저 정보
            const userID = payload.pointer.user_id;
            const contentID = payload.space_content_id;
            let updatedContents;
            
            // contents 배열 내에서 특정 content의 user_id 키의 pointer 정보 업데이트
            updatedContents = state.contents.map((content) => {
                if (content.info.id === contentID) {
                    if(content.pointers) {
                        //포인터들이 있음
                        return {
                            ...content,
                            pointers: {
                            ...content.pointers,
                            [userID]: {
                                ...content.pointers[userID],
                                coordinates: payload.pointer.coordinates, // coordinates 업데이트
                            },
                            },
                        };
                    } else {
                        //아직 포인터가 없음
                        return {
                            ...content,
                            pointers: {
                                [userID]: {...payload.pointer},
                            },
                        };
                    }

                }
                return content;
            });

            // 새로운 state 구조 생성
            return {
                ...state,
                contents: updatedContents,
            };
        }

        case UPDATE_SPACE_CONTENT_MARKUP: {
            if (!payload || !payload.space_content_id) return state;
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(element => element.info.id === payload.space_content_id);
            // let content = contents[idx];

            let markups = contents[idx].markups
                ? contents[idx].markups.filter(element => element.id !== payload.id)
                : [];

            let content = {
                ...contents[idx],
                markups: [...markups, payload],
            };
            contents[idx] = content;

            return {
                ...state,
                contents: contents,
            };
        }

        case REMOVE_SPACE_CONTENT_MARKUP: {
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(element => element.info.id === payload.space_content_id);
            // let content = contents[idx];
            let markups = contents[idx].markups.filter(element => element.id !== payload.id);
            
            let content = {
                ...contents[idx],
                markups: markups,
            };
            contents[idx] = content;

            return {
                ...state,
                contents: contents,
            };
        }

        case CLEAN_SPACE_CONTENT_MARKUP: {
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(element => element.info.id === payload);
            // let content = contents[idx];
            let content = {
                ...contents[idx],
                markups: [],
            };
            contents[idx] = content;

            return {
                ...state,
                contents: contents,
            };
        }

        case SET_CONTENT_MARK_UP_LASER: {
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(content => content.info.id === payload.space_content_id);
            if (!contents[idx]) return state;
            contents[idx].temp_data = contents[idx].temp_data ? contents[idx].temp_data : {};
            contents[idx] = {
                ...contents[idx],
                temp_data: {
                    ...contents[idx].temp_data,
                    laser: {
                        page: payload.page,
                        data: payload.data,
                    },
                },
            };

            return {
                ...state,
                contents: contents,
            };
        }

        case RESET_CONTENT_MARK_UP_LASER: {
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(content => content.info.id === payload.space_content_id);
            contents[idx].temp_data = contents[idx].temp_data ? contents[idx].temp_data : {};
            contents[idx] = {
                ...contents[idx],
                temp_data: {
                    ...contents[idx].temp_data,
                    laser: null,
                },
            };

            return {
                ...state,
                contents: contents,
            };
        }

        case SET_SPACE_CONTENT_IS_FOLLOW: {
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(content => content.info.id === payload.id);
            contents[idx] = {
                ...contents[idx],
                is_follow: payload.is_follow,
            };

            return {
                ...state,
                contents: contents,
            };
        }

        case SET_SPACE_NOTES: {
            return {
                ...state,
                notes: {
                    ...state.notes,
                    data: payload,
                },
            };
        }

        case SET_SPACE_SELECTED_NOTE: {
            const note = state.notes.data.find(element => element.id === payload);
            return {
                ...state,
                notes: {
                    ...state.notes,
                    selected_note: note,
                },
            };
        }

        case RESET_SPACE_SELECTED_NOTE: {
            return {
                ...state,
                notes: {
                    ...state.notes,
                    selected_note: null,
                },
            };
        }

        case UPDATE_SPACE_NOTE: {
            let notes = state.notes.data ? state.notes.data : [];
            const idx = notes.findIndex(content => content.id === payload.id);
            if (idx === -1) {
                notes.unshift(payload);
                return {
                    ...state,
                    notes: { ...state.notes, data: [...notes] },
                };
            } else {
                notes[idx] = {
                    ...notes[idx],
                    ...payload,
                };
                let selected_note = state.notes.selected_note;

                if (selected_note && selected_note.id === payload.id) {
                    selected_note = notes[idx];
                }

                return {
                    ...state,
                    notes: { ...state.notes, data: [...notes], selected_note: selected_note },
                };
            }
        }

        case REMOVE_SPACE_NOTE: {
            let notes = state.notes.data;
            notes = notes.filter(el => el.id !== payload.id);

            let selected_note = state.notes.selected_note;
            if (selected_note && selected_note.id === payload.id) {
                selected_note = null;
            }

            return {
                ...state,
                notes: {
                    ...state.notes,
                    data: notes,
                    selected_note: selected_note,
                },
            };
        }

        case UPDATE_SPACE_NOTE_READ: {
            let notes = state.notes.data;
            for (let noteId of payload) {
                const idx = notes.findIndex(el => el.id === noteId);
                notes[idx] = {
                    ...notes[idx],
                    is_read: true,
                };
            }
            return {
                ...state,
                notes: { ...state.notes, data: [...notes] },
            };
        }

        case UPDATE_SPACE_NOTE_THREAD: {
            let notes = state.notes.data;
            const idx = notes.findIndex(el => el.id === payload.note_item_id);
            notes[idx] = {
                ...notes[idx],
                thread: {
                    ...notes[idx].thread,
                    time_last_thread: payload.time_last_thread,
                    data: [...notes[idx].thread.data, { ...payload }],
                    count: parseInt(notes[idx].thread.count) + 1,
                    count_unread: payload.is_read
                        ? parseInt(notes[idx].thread.count_unread)
                        : parseInt(notes[idx].thread.count_unread) + 1,
                },
            };

            let selected_note = state.notes.selected_note;
            if (selected_note && selected_note.id === payload.note_item_id) {
                selected_note = {
                    ...selected_note,
                    thread: notes[idx].thread,
                };
            }

            return {
                ...state,
                notes: { ...state.notes, selected_note: selected_note, data: [...notes] },
            };
        }

        case UPDATE_SPACE_NOTE_THREAD_READ: {
            let notes = state.notes.data;
            let idx = notes.findIndex(el => el.id === payload);
            let threads = notes[idx].thread.data;

            let isReadNote = false;
            if (state.notes.selected_note && state.notes.selected_note.id === payload) {
                isReadNote = true;
            }

            for (let i in threads) {
                threads[i] = { ...threads[i], is_read: true };
            }
            notes[idx] = {
                ...notes[idx],
                thread: {
                    ...notes[idx].thread,
                    data: [...threads],
                    count: notes[idx].thread.count,
                    count_unread: isReadNote ? 0 : notes[idx].thread.count_unread,
                },
            };

            let selected_note = state.notes.selected_note;
            if (selected_note.id === payload.note_item_id) {
                selected_note = {
                    ...selected_note,
                    thread: notes[idx].thread,
                };
            }

            return {
                ...state,
                notes: { ...state.notes, selected_note: selected_note, data: [...notes] },
            };
        }

        case UPDATE_SPACE_TEMP_NOTE: {
            const content = state.contents.find(element => element.info.id === payload.contentId);
            return {
                ...state,
                notes: {
                    ...state.notes,
                    temp_data: {
                        ...content,
                        contentId: payload.imageContentId,
                        file: payload.file,
                    },
                    UPDATE_SPACE_NOTE_READ,
                },
            };
        }

        case RESET_SPACE_TEMP_NOTE: {
            return {
                ...state,
                notes: {
                    ...state.notes,
                    temp_data: {},
                },
            };
        }

        case WINDOW_ADD: {
            //console.log('STATE: WINDOW_ADD')
            let contents = state.space_option.window_info.contents;
            let ratio = state.space_option.window_info.ratio;

            for (let key of Object.keys(payload.windows)) {
                if (payload.windows[key].space_content_id)
                    contents = {
                        ...contents,
                        [key]: payload.windows[key].space_content_id,
                    };

                if (payload.windows[key].ratio)
                    ratio = {
                        ...ratio,
                        [key]: payload.windows[key].ratio,
                    };
            }

            return {
                ...state,
                space_option: {
                    window_info: {
                        ...state.space_option.window_info,
                        target_window: payload.target_window,
                        active_window: payload.active_window,
                        contents: contents,
                        ratio: ratio,
                    },
                },
            };
        }

        case WINDOW_RESIZE: {
            /*payload format
            windows: {
                0: { ratio, width, height},
                1: { ratio, width, height},
            }
            update state.space_option.window_info according to payload
            */

            return {
                ...state,
                space_option: {
                    ...state.space_option,
                    window_info: {
                        ...state.space_option.window_info,
                        ratio: {
                            ...state.space_option.window_info.ratio,
                            ...(payload.windows[0] && { 0: payload.windows[0].ratio }),
                            ...(payload.windows[1] && { 1: payload.windows[1].ratio })
                        }
                    }
                }
            };
        }

        case WINDOW_CONTENT_REMOVE: {
            //console.log('STATE: WINDOW_CONTENT_REMOVE')
            let contents = state.space_option.window_info.contents;
            contents = {
                ...contents,
                [payload]: null,
            };

            return {
                ...state,
                space_option: {
                    window_info: {
                        ...state.space_option.window_info,
                        // active_window: payload,
                        contents: contents,
                    },
                    
                },
            };
        }

        case WINDOW_SWAP: {
            //console.log('STATE: WINDOW_SWAP')
            
            let contents = {}
            let ratio
            for (let i of Object.keys(payload.windows)) {
                contents = {
                    ...contents,
                    [i]: payload.windows[i].space_content_id,
                };

                ratio = {
                    ...ratio,
                    [i] : payload.windows[i].ratio
                }
            }

            return {
                ...state,
                command: type,
                space_option: {
                    window_info: {
                        ...state.space_option.window_info,
                        active_window: payload.active_window,
                        contents: contents,
                        ratio 
                    },
                    
                },
            };
        }

        case WINDOW_ACTIVATE: {
            //console.log('STATE: WINDOW_ACTIVATE')
            return {
                ...state,
                space_option: {
                    window_info: {
                        ...state.space_option.window_info,
                        target_window: payload.index,
                        active_window: payload.index,
                    },
                },
            };
        }

        case WINDOW_REMOVE: {
            //console.log('STATE: WINDOW_REMOVE')
            let contents = state.space_option.window_info.contents
            const remainingWindowIndex = payload.target_window === 1 ? 0 : 1

            let spaceContentId 

            if(contents[remainingWindowIndex] === null && contents[payload.target_window] === null){
                spaceContentId = null
            } else if(contents[remainingWindowIndex] === null && contents[payload.target_window] !== null){
                spaceContentId = contents[payload.target_window]
            } else {
                spaceContentId = contents[remainingWindowIndex]
            }

            contents = {
                0:  spaceContentId
            }

            return {
                ...state,
                space_option: {
                    window_info: {
                        target_window: payload.target_window,
                        active_window: payload.active_window,
                        contents: contents,
                        ratio:{0: payload.windows[0].ratio},
                    },
                },
            };
        }


        case TOGGLE_AR: {
            const {space_content_id, is_ar_on} = payload
            let contents = [...state.contents]; // create a new copy of the array
            const idx = contents.findIndex(content => content.info.id === space_content_id);

            
            contents[idx] = {
                ...contents[idx],
                option:{
                    ...contents[idx].option,
                    is_ar_on}
            };

            return {
                ...state,
                contents: contents,
            };
        }

        case IS_MIRROR_MODE: {
            let device = state.local_device;

            if(payload){
                device['is_mirror_mode'] = payload
            } else {
                return
            }

            return {
                ...state,
                local_device:device
            }
        }

        default:
            return state;
    }
};

export default spaceReducer;
