const logger = require('../../utils/logger')('space_state.js');

const OPERATION = {
    ADD: 'ADD',
    REMOVE: 'REMOVE',
    UPDATE: 'UPDATE'
};

const MIN_STREAMING_USRES = 2;
let spaces = {};
/*
spaces = {
    space_id : {
        host: uuid,
        controller: uid,
        users: {
            user_id: {
                socket_id: uuid,
                agora_uid: int,
                mic,
                time_joined:epoch
            }
        },
        active_content: uuid,
        controller: uuid,
        contents: [{id, 
            control: {},
            markups:[{ }]
        ],
        notes: [{id, ...}],
        windows: {
            INDEX: {
                space_content_id: uuid,
                ratio: float
            }
        }
    }
}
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
    } catch (error){
        logger.error(error.message);
    }
}

exports.setSpaceState = (spaceID, key, data) => {
    try {
        spaces[spaceID][key] = data;
        logger.info(`space(${spaceID}) state ${key} updated to ${data}`);
    } catch (error){
        logger.error(error.message);
    }
}

exports.setUserState = (operation, spaceID, userID, key, data) => {
    try {
        switch (operation) {
            case OPERATION.REMOVE:
                if (key) {
                    delete spaces[spaceID].users[userID][key];
                    logger.info(`user(${userID}) ${key} state removed`);
                } else {
                    delete spaces[spaceID].users[userID];
                    logger.info(`user(${userID}) left space(${spaceID})`);
                }

                if (spaces[spaceID].users.length ==0) {
                    //destroy space
                    delete spaces[spaceID];
                    logger.info(`there is no user in the space, space deleted (${spaceID})`);
                }
                
                break;
            default:
                if (!spaces[spaceID]) {
                    //init space
                    initSpaceState(spaceID);

                    //init default controller
                    this.setSpaceState(spaceID, 'controller', userID);
                }

                if(!spaces[spaceID].users[userID]) {
                    //init user
                    spaces[spaceID].users[userID] = {
                        socket_id: null,
                        agora_uid: null,
                        mic : true,
                        time_joined: Date.now()
                    }
                }

                spaces[spaceID].users[userID][key] = data;
                if (spaces[spaceID].users[userID][key]) {
                    logger.info(`user(${userID}) ${key} state udpated`);
                } else {
                    logger.info(`user(${userID}) ${key} state added`);
                }
                break;
        }
    } catch (error){
        logger.error(error.message);
    }
}

exports.setContentState = (operation, spaceID, value) => {
    try {
        switch (operation) {
            case OPERATION.ADD:
                const primitiveContent = {
                    id: value,
                    control: {},
                    markups: []
                }
                spaces[spaceID].contents.push(primitiveContent);
                break;
            case OPERATION.REMOVE:
                const index = spaces[spaceID].contents.findIndex(data=> data.id == value);
                spaces[spaceID].contents.splice(index, 1);
                break;
        }
    } catch (error){
        logger.error(error.message);
    }
}


exports.setWindowState = (operation, spaceID, value) => {
    try {
        switch (operation) {
            case OPERATION.ADD:
                const primitiveWindow = {
                    space_content_id: null,
                    ratio: 0.5
                }
                spaces[spaceID].windows.push(primitiveWindow);
                break;
            case OPERATION.UPDATE:
                let currentWindow = spaces[spaceID].windows;
                    
                    break;
            case OPERATION.REMOVE:
                delete spaces[spaceID].windows[value];
                break;
        }
    } catch (error){
        logger.error(error.message);
    }
}

exports.setControlState = (operation, spaceID, value) => {
    try {
    } catch (error){
        logger.error(error.message);
    }
}

exports.setMarkupState = (operation, spaceID, value) => {
    try {
        //FIXEME: TBD
    } catch (error){
        logger.error(error.message);
    }
}

exports.setNoteState = (operation, spaceID, value) => {
    try {
        //FIXEME: TBD
    } catch (error){
        logger.error(error.message);
    }
}


exports.getSpaceAllState = (spaceID) => {
    try {
        return spaces[spaceID];
    } catch (error){
        logger.error(error.message);
        return null;
    }
}

exports.getSpaceState = (spaceID, key) => {
    try {
        return spaces[spaceID][key];
    } catch (error){
        logger.error(error.message);
        return null;
    }
}

exports.checkStreamingAvailablity = (spaceID) => {
    let is_streaming_available = false;
    try {
        const countUsers = Object.keys(spaces[spaceID].users).length;
        logger.info(`space(${spaceID}) current user count : ${countUsers}`);

        if(countUsers >= MIN_STREAMING_USRES) {
            is_streaming_available = true;
        }

        return is_streaming_available;
    } catch (error){
        logger.error(error.message);
        return is_streaming_available;
    }
}

exports.getUserState = (spaceID, userID) => {
    try {
        if(userID) {
            return spaces[spaceID].users[userID];
        } else {
            return spaces[spaceID].users;
        }
        
    } catch (error){
        logger.error(error.message);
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
        logger.error(error.message);
        return null;
    }
}

exports.getControlState = (spaceID, contentID) => {
    try {
        const index = spaces[spaceID].contents.findIndex(data=> data.id == contentID);
        return spaces[spaceID].contents[index].control;
    } catch (error){
        logger.error(error.message);
        return null;
    }
}

exports.getMarkupState = (spaceID, contentID) => {
    try {
        const index = spaces[spaceID].contents.findIndex(data=> data.id == contentID);
        return spaces[spaceID].contents[index].markups;
    } catch (error){
        logger.error(error.message);
        return null;
    }
}

exports.getNoteState = (spaceID) => {
    try {
        return spaces[spaceID].notes;
    } catch (error){
        logger.error(error.message);
        return null;
    }
}

exports.getAgoraUserList = (spaceID) => {
    try {
        let result = {};
        const users = spaces[spaceID].users;

        for(let key of Object.keys(users)){

            result = {
                ...result,
                [key]:{
                    uid: users[key].agora_uid
                }
            }
        }

        return result;
    } catch (error){
        logger.error(error.message);
        return null;
    }
}

/*
exports.registerAgoraToken = (space_id, user_id, token) => {
    try {
        spaces[space_id].users[user_id].agora_token = token;
        return true;
    } catch (error) {
        logger.error(error.message);
        return false;
    }
};

exports.registerAgoraUID = (space_id, user_id, UID) => {
    try {
        spaces[space_id].users[user_id].agora_uid = UID;
        return true;
    } catch (error) {
        logger.error(error.message);
        return false;
    }
};

exports.getAgoraToken = (space_id, user_id) => {
    try {
        return spaces[space_id].users[user_id].agora_token;
    } catch (error) {
        logger.error(error.message);
        return null;
    }
};
*/