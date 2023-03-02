import { SET_SPACE, RESET_SPACE, UPDATE_SPACE_USER, SET_SPACE_CONTROLLER } from '../actions/types';

const INITIAL_STATE = {
    info: {
        id: null, //uuid
        title: null, //text
        description: null, //text
        address: null, //undefined
        privacyLevel: null, //uuid
        host: null, //uuid,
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
        //     openBy: uuid,
        //     isActivated: bool,
        //     control: {
        //         page,
        //         zoom,
        //         pan,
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
        // },
    ],
    activatedContent: {
        id: null, //uuid
        info: {
            type: null, //text
            title: null, //text
            description: null, //text
            url: null, //text
            thumbnailUrl: null, //text
        },
        subContents: null, //bundle, chapter
        openBy: null, //uuid,
        isActivated: false, //bool
        control: {
            // page,
            // zoom,
            // pan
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
};

const spaceReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case SET_SPACE:
            return {
                ...state,
                ...payload,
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

        case UPDATE_SPACE_USER: {
            let users = state.users;
            users.attendees = {
                ...users.attendees,
                ...payload,
            };

            return {
                ...state,
                users: users,
            };
        }

        default:
            return state;
    }
};

export default spaceReducer;
