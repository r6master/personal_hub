const logger = require('../../utils/logger')('space_state.js');

const OPERATION = {
    ADD: 'ADD',
    REMOVE: 'REMOVE',
    REMOVE_ALL: 'REMOVE_ALL',
    UPDATE: 'UPDATE'
}
let spaces = {};
/*
spaces = {
    space_id : {
        host: uuid,
        controller: uid,
        users: {
            user_id: {
                info: {
                    first_name, 
                    last_name,
                    email,
                    profile_url
                },
                status: {
                    network_space,
                    network_webrtc,
                    network_stream
                    mute,
                    video_track,
                    audio_track,
                },
                socket_id: uuid,
                agora_token:uuid,
                agora_uid: int,
                time_joined:epoch
            }
        },
        active_content: uuid, //space_content_id
        active_window: int(0|1), //
        contents: [
            {
                space_content_id,
                content_id,
                open_by: uuid,
                control: {
                    zoom: double,
                    pan: {
                        x: double,
                        y: double,
                    },
                },
                markups:[{
                    id, //markup의 id
                    space_content_id: uuid, //멀티 컨텐트 오픈이 허용되므로 space_content의 PK 값
                    content_id: uuid,
                    ...
                }]
            }
        ],
        notes: [
            id: uuid,
            title: text,
            description: text,
            time_created: text,
            url: text,
            thumbnail_url: text,
            create_by : uuid
        ]
    }
}
*/
/*
LOG FORMAT
[STATE:${spaceID}] ${key.toUpperCase()} state (added | updated to ${value} | removed) 
[STATE:${spaceID}] user(${userID}) ${key.toUpperCase()} state (added | updated to ${value} | removed)
[STATE:${spaceID}] content(${contentID}) ${key.toUpperCase()} state (added | updated to ${value} | removed)
[STATE:${spaceID}] note(${noteID}) ${key.toUpperCase()} state (added | updated to ${value} | removed)
*/

const initSpaceState = (spaceID) => {
    try {
        if (!spaces[spaceID]) {
            spaces[spaceID] = {
                host: null,
                controller: null,
                active_content: null,
                active_window: null,
                users: {},
                notes: [],
                contents:[]
            };
        }
        logger.info(`[STATE:${spaceID}] space state initialized`);        
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
    }
}

const findContentIndex = (spaceID, spaceContentID) => {
    const index = spaces[spaceID].contents.findIndex(content=> content.space_content_id == spaceContentID);
    return index;
}

const findMarkupIndex = (spaceID, contentIndex, markupID) => {
    const index = spaces[spaceID].contents[contentIndex].markups.findIndex(markup=> markup.id == markupID);
    return index;
}

const findNoteIndex = (spaceID, noteID) => {
    const index = spaces[spaceID].notes.findIndex(note=> note.id == noteID);
    return index;
}

exports.setSpaceState = (operation, spaceID, key, data) => {
    try {
        switch (operation) {
            case OPERATION.REMOVE:
                delete spaces[spaceID];
                logger.info(`[STATE:${spaceID}] state removed`);     
                break;
            default:
                spaces[spaceID][key] = data;
                logger.info(`[STATE:${spaceID}] ${key.toUpperCase()} state updated to ${data}`);     
                break;
        }
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
    }
}

exports.setUserState = (operation, spaceID, key, data) => {
    try {
        const { userID, value } = data;
        switch (operation) {
            case OPERATION.REMOVE:
                if (key) {
                    delete spaces[spaceID].users[userID][key];
                    logger.info(`[STATE:${spaceID}] user(${userID}) ${key.toUpperCase()} state removed`);
                } else {
                    delete spaces[spaceID].users[userID];
                    logger.info(`[STATE:${spaceID}] user(${userID}) state removed`);
                }

                if (spaces[spaceID].users.length ==0) {
                    //destroy space
                    delete spaces[spaceID];
                    logger.info(`[STATE:${spaceID}] there is no user in the space, space deleted`);
                }
                
                break;
            default:
                if (!spaces[spaceID]) {
                    //init space
                    initSpaceState(spaceID);

                    //init default controller
                    this.setSpaceState('UPDATE', spaceID, 'controller', userID);
                }

                if(!spaces[spaceID].users[userID]) {
                    //init user
                    spaces[spaceID].users[userID] = {
                        socket_id: null,
                        agora_token: null,
                        agora_uid: null,
                        mic : true,
                        time_joined: Date.now(),
                        info: {
                            first_name: null, 
                            last_name: null,
                            profile_url: null
                        },
                        status: {
                            network_stream: null,
                            speaking: null,
                            video_track: null,
                            audio_track: null,
                        }
                    }
                }

                if (spaces[spaceID].users[userID][key]) {
                    logger.info(`[STATE:${spaceID}] user(${userID}) ${key.toUpperCase()} state udpated`);
                } else {
                    logger.info(`[STATE:${spaceID}] user(${userID}) state added`);
                }

                spaces[spaceID].users[userID][key] = value;
                break;
        }
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
    }
}

exports.setContentState = (operation, spaceID, key, data) => {
    try {
        const { space_content_id, content_id, user_id, value} = data;
        let index;

        switch (operation) {
            case OPERATION.ADD:
                const primitiveContent = {
                    space_content_id,
                    content_id,
                    open_by: user_id,
                    control: {
                        zoom: null,
                        pan: {
                          x: 0,
                          y: 0,
                        },
                    },
                    markups: [],
                    
                }
                spaces[spaceID].contents.push(primitiveContent);

                logger.info(`[STATE:${spaceID}] content(${space_content_id}:${content_id}) state added`);
                break;
            case OPERATION.REMOVE:
                index = findContentIndex(spaceID, space_content_id);
                spaces[spaceID].contents.splice(index, 1);

                logger.info(`[STATE:${spaceID}] content(${space_content_id}:${content_id}) state removed`);
                break;
            default:
                index = findContentIndex(spaceID, space_content_id);
                spaces[spaceID].contents[index][key] = value;

                logger.info(`[STATE:${spaceID}] content(${space_content_id}:${content_id}) ${key.toUpperCase()} state updated`);
                break;
        }
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
    }
}

exports.setControlState = (spaceID, data) => {
    try {
        const { space_content_id, content_id, mode, value } = data;
        const contentIndex = findContentIndex(spaceID, space_content_id);
        
        spaces[spaceID].contents[contentIndex].control = value;

        logger.info(`[STATE:${spaceID}] control(${space_content_id}:${content_id}) ${mode} state updated`);
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
    }
}

exports.setMarkupState = (operation, spaceID, key, data) => {
    try {
        const { space_content_id, content_id, type, value } = data;
        const contentIndex = findContentIndex(spaceID, space_content_id);
        let markupIndex;

        switch (operation) {
            case OPERATION.ADD:
                spaces[spaceID].contents[contentIndex].push(data);

                logger.info(`[STATE:${spaceID}] markup(${space_content_id}:${content_id}) ${type} state added`);
                break;
            case OPERATION.REMOVE:
                markupIndex = findMarkupIndex(spaceID, contentIndex, data.id);
                spaces[spaceID].contents[contentIndex].markups.splice(markupIndex, 1);

                logger.info(`[STATE:${spaceID}] markup(${space_content_id}:${content_id}) ${type} state removed`);
                break;
            case OPERATION.REMOVE_ALL:
                    spaces[spaceID].contents[contentIndex].markups = [];
    
                    logger.info(`[STATE:${spaceID}] markup(${space_content_id}:${content_id}) state all removed`);
                    break;
            default:
                markupIndex = findMarkupIndex(spaceID, contentIndex, data.id);
                spaces[spaceID].contents[contentIndex].markups[markupIndex][key] = value;

                logger.info(`[STATE:${spaceID}] markup(${space_content_id}:${content_id}) ${key.toUpperCase()} state updated`);
                break;
        }
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
    }
}

exports.setNoteState = (operation, spaceID, data) => {
    try {
        const { id, value } = data;
        let noteIndex;
        
        switch (operation) {
            case OPERATION.ADD:
                spaces[spaceID].notes.push(data);

                logger.info(`[STATE:${spaceID}] note(${id}) state added`);
                break;
            case OPERATION.REMOVE:
                noteIndex = findNoteIndex(spaceID, id);
                spaces[spaceID].notes.splice(noteIndex, 1);

                logger.info(`[STATE:${spaceID}] note(${id}) state removed`);
                break;
            case OPERATION.REMOVE_ALL:
                    spaces[spaceID].notes = [];
    
                    logger.info(`[STATE:${spaceID}] note state all removed`);
                    break;
            default:
                noteIndex = findNoteIndex(spaceID, id);
                spaces[spaceID].notes[noteIndex] = value;

                logger.info(`[STATE:${spaceID}] note(${id}) state updated`);
                break;
        }
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
    }
}


exports.getSpaceAllState = (spaceID) => {
    try {
        return spaces[spaceID];
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
        return null;
    }
}

exports.getSpaceState = (spaceID, key) => {
    try {
        return spaces[spaceID][key];
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
        return null;
    }
}

exports.getUserState = (spaceID, userID) => {
    try {
        if(userID) {
            //FIXME : this has control should be removed in the future
            let user = spaces[spaceID].users[userID];

            if (spaces[spaceID].controller == userID) {
                user.has_controll = true;
            } else {
                user.has_controll = false;
            }
            return user;
        } else {
            return spaces[spaceID].users;
        }
        
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
        return null;
    }
}

exports.getContentState = (spaceID, contentID) => {
    try {
        if(contentID) {
            const index = spaces[spaceID].contents.findIndex(data=> data.id == contentID);
            return spaces[spaceID].contents[index];
        } else {
            return spaces[spaceID].contents;
        }
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
        return null;
    }
}

exports.getControlState = (spaceID, contentID) => {
    try {
        const index = spaces[spaceID].contents.findIndex(data=> data.id == contentID);
        return spaces[spaceID].contents[index].control;
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
        return null;
    }
}

exports.getMarkupState = (spaceID, contentID) => {
    try {
        const index = spaces[spaceID].contents.findIndex(data=> data.id == contentID);
        return spaces[spaceID].contents[index].markups;
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
        return null;
    }
}

exports.getNoteState = (spaceID) => {
    try {
        return spaces[spaceID].notes;
    } catch (error){
        logger.error(`[STATE:${spaceID}] ${error.message}`);
        return null;
    }
}