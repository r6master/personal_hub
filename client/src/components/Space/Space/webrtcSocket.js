import * as types from './type';
import { io } from 'socket.io-client';
import {
    setContentMarkUp,
    setContentControl,
    setWebRTCUser,
} from '../../../actions';

let connect = null;
let peerConnections = {};
let dataChannels = {};
let globalDispatch = null;
let remoteSteams = [];
let connectionStatus = {};
let selfID = null;

const iceServers = {
    iceServers: [
        {
            urls: process.env.REACT_APP_MOZILLA_STUN_URL,
        },
        {
            urls: process.env.REACT_APP_GOOGLE_STUN_URL,
        },
        {
            urls: process.env.REACT_APP_BECAUSEWHYNOT_STUN_URL,
        },
        {
            urls: process.env.REACT_APP_TURN_URL,
            credential: process.env.REACT_APP_TURN_CREDENTIAL,
            username: process.env.REACT_APP_TURN_USERNAME,
        },
    ],
};

export const subscribeConnection = (space_id, currentUser) => {
    connect = io.connect('', { path: '/socket.io/webrtc' });
    connect.on('connect', () => {
        console.log('connected to webrtc server');
    });

    connect.on('joined', data => {
        const spaceID = data.spaceID;
        connect.emit('check_ready', { spaceID: spaceID });

        //create user connection status
        selfID = data.userID
        createUserConnectionStatus(selfID);
    });

    connect.on('relay_candidate', function (event) {
        // checking turn
        if (event.candidate.indexOf('typ relay') > -1) {
            console.log(`using turn : ${event.other}`)
            updateConnectionStatus(event.other);
        }

        createCandidate(event, peerConnections);
    });

    connect.on('request_offer', function (data) {
        let other = data.other;
        
        // create data channel
        createDataChannel(other, currentUser, peerConnections, dataChannels);

        // create offer
        createOffer(space_id, currentUser, other, peerConnections, peerConnections, dataChannels);
    });

    connect.on('relay_offer', async function (event) {
        try {
            let target = event.target;
            let other = event.other;
            let sdp = { sdp: event.sdp, type: event.type };

            console.log(`received an offer from ${other}`);

            //create user connection status
            createUserConnectionStatus(other);

            // set remote desc
            peerConnections[other].setRemoteDescription(new RTCSessionDescription(sdp));
            console.log(`set remote description with user : ${other}`);

            // join data channel
            peerConnections[other].ondatachannel = function (event) {
                dataChannels[other] = event.channel;

                registerDataChannelCallback(target, other, dataChannels);
            };

            // answer : cross from and to
            await createAnswer(space_id, other, target, peerConnections);
        } catch (e) {
            console.log('(ERROR)' + e.message);
        }
    });

    connect.on('relay_answer', function (event) {
        // let from = event.from;
        let other = event.other;
        let sdp = { sdp: event.sdp, type: event.type };

        console.log(`received an answer from user : ${other}`);

        // set remote desc
        peerConnections[other].setRemoteDescription(new RTCSessionDescription(sdp));
    });

    connect.on('leave', function (data) {
        // let spaceID = data.spaceID;
        let userID = data.userID;

        // state.current = STATE_LEFT;

        disconnectWebrtc(data.userID, currentUser, peerConnections, dataChannels);

        console.log(`${userID} left space`);
    });
};

export const joinWebRTC = (spaceID, userID, availableCAM) => {
    console.log('joining space');
    connect.emit('join', { spaceID: spaceID, userID: userID, availableCAM });
};

export const unsubscribeConnection = currentUser => {
    if (connect) connect.disconnect();
};

export const peerConnectionSocket = (dispatch, currentUser, spaceID, localStream, users) => {
    connect.on('request_pc', data => {
        console.log(data, 'requesting peer connection');
        let other = data.other;
        globalDispatch = dispatch;

        const onicecandidate = event => {
            if (event.candidate) {
                console.log(`received my ice candidate`);

                // checking turn
                if (event.candidate.candidate.indexOf('typ relay') > -1) {
                    console.log(`using turn : ${currentUser}`)
                    updateConnectionStatus(currentUser, true);
                } 
                
                connect.emit('candidate', {
                    type: 'candidate',
                    label: event.candidate.sdpMLineIndex,
                    id: event.candidate.sdpMid,
                    candidate: event.candidate.candidate,
                    spaceID: spaceID,
                    other: other,
                    target: currentUser,
                });
            }
        };

        const onRemoteStreamReceived = (event, targetID, dispatch) => {
            let remoteStream = remoteSteams.find(element => element.user_id);

            if (!remoteStream) {
                remoteStream = {
                    user_id: targetID,
                    audio: null,
                    video: null,
                };
            }

            if (event.track.kind === 'audio') {
                remoteStream = {
                    ...remoteStream,
                    audio: event.streams[0],
                };
            }

            if (event.track.kind === 'video') {
                remoteStream = {
                    ...remoteStream,
                    video: event.streams[0],
                };
            }

            let user = {
                user_id: targetID,
                remoteStream: remoteStream,
            };

            remoteSteams.push(user);
            if (user !== undefined) dispatch(setWebRTCUser(user));
        };

        const createPeerConnection = (targetUser, localStream) => {
            try {
                if (currentUser != targetUser && !peerConnections[targetUser]) {
                    // create peer connection
                    peerConnections[targetUser] = new RTCPeerConnection(iceServers);
                }

                peerConnections[targetUser].onicecandidate = event => onicecandidate(event);
                peerConnections[targetUser].oniceconnectionstatechange = event =>
                    onICEConnectionStateChange(event, currentUser, targetUser);
                peerConnections[targetUser].ontrack = async event => {
                    onRemoteStreamReceived(event, targetUser, dispatch);
                    /** sound test 용 */
                    // window.setInterval(() => {
                    //     if (!peerConnections[targetUser]) {
                    //         return;
                    //     }

                    //     const receiver = peerConnections[targetUser]
                    //         .getReceivers()
                    //         .find(r => r.track.kind === 'audio');
                    //     const sources = receiver.getSynchronizationSources();
                    //     sources.forEach(source => {
                    //         console.log('Remove sound' + JSON.stringify(source));
                    //     });

                    //     window.setInterval(() => {
                    //         if (!peerConnections[targetUser]) {
                    //             return;
                    //         }
                    //         const receiver = peerConnections[targetUser]
                    //             .getReceivers()
                    //             .find(r => r.track.kind === 'audio');
                    //         const sources = receiver.getSynchronizationSources();
                    //         sources.forEach(source => {
                    //             console.log('Remote sound' + JSON.stringify(source));
                    //         });
                    //     }, 10000);
                    // }, 10000);
                };
                localStream.getTracks().forEach(track => {
                    peerConnections[targetUser].addTrack(track, localStream);
                });
            } catch (e) {
                console.log('Error:', e);
            }
        };

        createPeerConnection(other, localStream);
    });
};

export const leaveConnectSokcet = (spaceID, userID) => {
    connect.emit('leave', spaceID, userID);
};

const createUserConnectionStatus = (userID) => {
    if(!connectionStatus[userID]) {
        let status = {
            isUsingTurn : false,
            isPeerConnection : false,
            isDataChannel : false
        }

        connectionStatus[userID] = status;
    }
}

const updateConnectionStatus = (userID, isUsingTurn) => {
    if (userID != null) {
        createUserConnectionStatus(userID);

        //check turn
        if (isUsingTurn != null) {
            connectionStatus[userID].isUsingTurn = isUsingTurn;
        }

        //check peer connection
        if (peerConnections[userID] && peerConnections[userID].iceConnectionState === 'connected') {
            connectionStatus[userID].isPeerConnection = true;

            //check my status
            if (connectionStatus[selfID].isPeerConnection === false) {
                connectionStatus[selfID].isPeerConnection = true;
            }

        } else {
            connectionStatus[userID].isPeerConnection = false;
        }

        //check data channel
        if(dataChannels[userID] && dataChannels[userID].readyState === 'open') {
            connectionStatus[userID].isDataChannel = true;

            //check my status
            if (connectionStatus[selfID].isDataChannel === false) {
                connectionStatus[selfID].isDataChannel = true;
            }
        } else {
            connectionStatus[userID].isDataChannel = false;
        }

        // other user
        globalDispatch(
            setWebRTCUser({
                user_id: userID,
                isPeerConnection: connectionStatus[userID].isPeerConnection,
                isDataChannel: connectionStatus[userID].isDataChannel,
                isUsingTurn: connectionStatus[userID].isUsingTurn,
            }),
        );

        //self
        globalDispatch(
            setWebRTCUser({
                user_id: selfID,
                isPeerConnection: connectionStatus[selfID].isPeerConnection,
                isDataChannel: connectionStatus[selfID].isDataChannel,
                isUsingTurn: connectionStatus[selfID].isUsingTurn,
            }),
        );
    }
};

/*********************************************
 * CUSTOM FUNCTION
 *********************************************/
function createCandidate(event, peerConnections) {
    console.log(`received other user's ice candidate`);
    try {
        let other = event.other;

        let iceCandidate = new RTCIceCandidate({
            sdpMLineIndex: event.label,
            candidate: event.candidate,
        });

        peerConnections[other].addIceCandidate(iceCandidate);
    } catch (e) {
        console.log('(ERROR)' + e.message);
    }
}

function createOffer(spaceID, target, other, peerConnections) {
    const offerOptions = {
        offerToReceiveAudio: 1,
        offerToReceiveVideo: 1,
    };

    console.log('creating offer...');

    if (target !== other) {
        peerConnections[other]
            .createOffer(offerOptions)
            .then(sessionDescription => {
                console.log('set local description', 'create offer', sessionDescription);
                peerConnections[other].setLocalDescription(sessionDescription);

                connect.emit('offer', {
                    type: 'offer',
                    sdp: sessionDescription.sdp,
                    spaceID: spaceID,
                    target,
                    other,
                });
            })
            .catch(e => {
                console.log(`(ERROR)Offer, Failed to create session description: ${e.toString()}`);
            });
    }
}

function createAnswer(spaceID, other, target, peerConnections) {
    try {
        console.log('create answer...');

        peerConnections[other]
            .createAnswer()
            .then(sessionDescription => {
                // console.log("set local description", sessionDescription);
                peerConnections[other].setLocalDescription(sessionDescription);
                console.log(`answer sent to user : ${other}`);
                connect.emit('answer', {
                    type: 'answer',
                    sdp: sessionDescription.sdp,
                    spaceID: spaceID,
                    other,
                    target,
                });
            })
            .catch(error => {
                console.log(error);
            });
    } catch (e) {
        console.log(`(ERROR)Answer, Failed to create session description: ${e.toString()}`);
    }
}

export function sendDataDataChannel(data, user_id) {
    try {
        if (user_id) {
            dataChannels[user_id].send(data);
        } else {
            let channelIDs = Object.keys(dataChannels);
            for (let i = 0; i < channelIDs.length; i++) {
                let id = channelIDs[i];
                if (dataChannels[id]) {
                    console.log(data);
                    dataChannels[id].send(data);
                }
            }
        }
    } catch (e) {
        console.log('(ERROR)' + e.message);
    }
}

function onChannelMessageReceive(event, id) {
    try {
        if (event.data) {
            const data = JSON.parse(event.data);
            console.log(data);
            if (data.mode === types.PLAY_TOOL) {
                globalDispatch(setContentControl(data));
            } else {
                globalDispatch(setContentMarkUp(data));
            }
        }
    } catch (e) {
        console.log('(ERROR)' + e.message);
    }
}

function createDataChannel(targetUser, currentUser, peerConnections, dataChannels) {
    //check existance
    if (currentUser !== targetUser && !dataChannels[targetUser]) {
        try {
            dataChannels[targetUser] = peerConnections[targetUser].createDataChannel('data');

            registerDataChannelCallback(currentUser, targetUser, dataChannels);
        } catch (e) {
            console.log('(ERROR)' + e.message);
        }
    }
}

function registerDataChannelCallback(currentUser, targetUser, dataChannels) {
    console.log(`registering data channel`);

    // add event handlers
    dataChannels[targetUser].onopen = event =>
        onChannelStateChange(event, currentUser, targetUser, dataChannels);
    dataChannels[targetUser].onclose = event =>
        onChannelStateChange(event, currentUser, targetUser, dataChannels);
    dataChannels[targetUser].onmessage = event => onChannelMessageReceive(event, targetUser);
}

function onChannelStateChange(event, currentUser, targetUser, dataChannels) {
    if (dataChannels[targetUser]) {
        const readyState = dataChannels[targetUser].readyState;
        console.log('Send channel state is: ' + readyState);
        if (readyState === 'open') {
            console.log(`Data channel connected to user : ${targetUser}`);
            updateConnectionStatus(targetUser);

            console.log(dataChannels);
        } else if (readyState === 'closed') {
            console.log(`Data channel disconnected with user : ${targetUser}`);
            updateConnectionStatus(targetUser);
            dataChannels[targetUser].close();
            delete dataChannels[targetUser];

            if (peerConnections[targetUser]) {
                createDataChannel(targetUser, currentUser, peerConnections, dataChannels);
            }
        }
    }
}

function onICEConnectionStateChange(event, currentUser, targetUser) {
    /*
    enum iceConnectionState {
        "closed",
        "failed",
        "disconnected",
        "new",
        "checking",
        "completed",
        "connected"
    };
    */
    const readyState = peerConnections[targetUser].iceConnectionState;

    console.log(`peer connection status : ${readyState} (with ${targetUser}`);

    if (readyState === 'connected') {
        console.log(peerConnections);

        updateConnectionStatus(targetUser);
    }
    if (readyState === 'failed' || readyState === 'disconnected' || readyState === 'closed') {
        //failed의 경우 restart 필요
        // 실패 처리
        updateConnectionStatus(targetUser);
    }
}

export const disconnectWebrtc = (userID, currentUser, peerConnections, dataChannels) => {
    try {
        //check who left the room
        if (userID === currentUser || (currentUser && !userID)) {
            let pcIDs = Object.keys(peerConnections);
            for (let i = 0; i < pcIDs.length; i++) {
                peerConnections[pcIDs[i]].close();
                peerConnections[pcIDs[i]] = null;
            }
            peerConnections = {};

            // detele all data channels because user(self) left the page
            let dcIDs = Object.keys(dataChannels);
            for (let i = 0; i < dcIDs.length; i++) {
                dataChannels[dcIDs[i]].close();
                dataChannels[dcIDs[i]] = null;
            }
            dataChannels = {};
        } else {
            // peer connection
            if (peerConnections[userID]) {
                peerConnections[userID].close();
                peerConnections[userID] = null;
                delete peerConnections[userID];
            }
        }
    } catch (e) {
        console.log('(ERROR)' + e.message);
    }
};