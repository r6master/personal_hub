import * as types from './type';
import { io } from 'socket.io-client';
import { setContentMarkUp, setContentControl, setWebRTCUser } from '../../../actions';

const MAX_RECONNECT = 3;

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
    connect = io.connect(``, { path: '/socket.io/webrtc' });
    connect.on('connect', () => {
        console.log('connected');
    });

    connect.on('joined', data => {
        let spaceID = data.spaceID;
        connect.emit('check_ready', { spaceID: spaceID });

        //create user connection status
        selfID = data.userID;
        createUserConnectionStatus(selfID);
    });

    connect.on('relay_candidate', function (event) {
        // checking turn
        if (event.candidate.indexOf('typ relay') > -1) {
            console.log(`using turn : ${event.other}`);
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
            if (!peerConnections[other].ondatachannel) {
                peerConnections[other].ondatachannel = function (event) {
                    dataChannels[other] = event.channel;

                    registerDataChannelCallback(target, other, dataChannels);
                };
            }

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

        disconnectWebrtc(data.userID);

        console.log(`user left space : ${userID}`);
    });

    connect.on('disconnect', () => {
        console.log('webRTC socket disconnected');
        globalDispatch(
            setWebRTCUser({
                isWebRTCSocket: false,
            }),
        );
    });

    connect.on('error', event => {
        console.log(event);
    });
};

export const joinWebRTC = (spaceID, userID) => {
    console.log('join space');
    connect.emit('join', { spaceID: spaceID, userID: userID });
};

export const unsubscribeConnection = currentUser => {
    if (connect) connect.disconnect();
};

export const peerConnectionSocket = (dispatch, currentUser, spaceID, localStream, users) => {
    connect.on('request_pc', data => {
        console.log(data, 'request pc');
        let other = data.other;
        globalDispatch = dispatch;

        const onicecandidate = event => {
            console.log('ice candidate');
            if (event.candidate) {
                console.log(`received my ice candidate`);

                // checking turn
                if (event.candidate.candidate.indexOf('typ relay') > -1) {
                    console.log(`using turn : ${currentUser}`);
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
            console.log(`remote stream received from :${targetID}`);
            let remoteStream = remoteSteams.find(element => element.user_id === targetID);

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
                if (peerConnections[targetUser]) {
                    peerConnections[targetUser].close();
                    delete peerConnections[targetUser];
                }
                if (currentUser != targetUser && !peerConnections[targetUser]) {
                    // create peer connection
                    peerConnections[targetUser] = new RTCPeerConnection(iceServers);
                }

                if (!peerConnections[targetUser].onicecandidate) {
                    peerConnections[targetUser].onicecandidate = event => onicecandidate(event);
                }

                if (!peerConnections[targetUser].oniceconnectionstatechange) {
                    peerConnections[targetUser].oniceconnectionstatechange = () =>
                        onICEConnectionStateChange(spaceID, targetUser);
                }
                if (!peerConnections[targetUser].ontrack) {
                    peerConnections[targetUser].ontrack = async event => {
                        onRemoteStreamReceived(event, targetUser, dispatch);
                    };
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
                }
                localStream.getTracks().forEach(track => {
                    peerConnections[targetUser].addTrack(track, localStream);
                });
            } catch (error) {
                console.log('Error:', error.message);
            }
        };

        createPeerConnection(other, localStream);
    });
};

export const leaveWebRtcSokcet = (spaceID, userID) => {
    console.log('leaving space');

    connect.emit('leave', spaceID, userID);

    disconnectWebrtc();
};

const createUserConnectionStatus = userID => {
    if (!connectionStatus[userID]) {
        let status = {
            isUsingTurn: false,
            isPeerConnection: false,
            isDataChannel: false,
            connectConut: 0,
        };

        connectionStatus[userID] = status;
    }
};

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
        if (dataChannels[userID] && dataChannels[userID].readyState === 'open') {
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
                isConnecting: false,
            }),
        );

        console.log(
            `user(${userID}) connection status updated : ${JSON.stringify(
                connectionStatus[userID],
            )}`,
        );
    }
};

/*********************************************
 * CUSTOM FUNCTION
 *********************************************/

function createCandidate(event, peerConnections) {
    try {
        // let from = event.from;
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
    if (dataChannels[targetUser]) {
        dataChannels[targetUser].close();
        delete dataChannels[targetUser];
    }

    if (
        currentUser !== targetUser &&
        (!dataChannels[targetUser] || dataChannels[targetUser].readyState == 'closed')
    ) {
        try {
            console.log(`data channel created with user : ${targetUser}`);

            dataChannels[targetUser] = peerConnections[targetUser].createDataChannel('data');

            registerDataChannelCallback(currentUser, targetUser, dataChannels);
        } catch (e) {
            console.log('(ERROR)' + e.message);
        }
    }
}

function registerDataChannelCallback(currentUser, targetUser, dataChannels) {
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
            console.log(`Channel opened with user : ${targetUser}`);
            globalDispatch(
                setWebRTCUser({
                    user_id: targetUser,
                    isDataChannel: true,
                }),
            );
            // do enable buttons if needed
        } else {
            console.log(`Channel closed with user : ${targetUser}`);
            globalDispatch(
                setWebRTCUser({
                    user_id: targetUser,
                    isDataChannel: false,
                }),
            );
            // do disable buttons if needed
            dataChannels[targetUser].close();
            delete dataChannels[targetUser];

            if (peerConnections[targetUser]) {
                createDataChannel(targetUser, currentUser, peerConnections, dataChannels);
            }
        }
    }
}

function onICEConnectionStateChange(spaceID, targetUser) {
    /*
    status : checking, connected, failed, disconnected, closed
    */
    const readyState = peerConnections[targetUser].iceConnectionState;

    console.log(`peer connection status : ${readyState} (with ${targetUser})`);
    if (readyState === 'connected') {
        connectionStatus[targetUser].connectConut = MAX_RECONNECT;
    } else if (
        readyState === 'failed' &&
        connectionStatus[targetUser].connectConut < MAX_RECONNECT
    ) {
        console.log(`reconnect peer connection with ${targetUser})`);

        connectionStatus[targetUser].connectConut += 1;

        connect.emit('check_ready', { spaceID, targetList: [targetUser] });
    } else if (readyState === 'closed') {
        dataChannels[targetUser].close();
        peerConnections[targetUser].close();

        delete dataChannels[targetUser];
        delete peerConnections[targetUser];
    }
    updateConnectionStatus(targetUser);
}

export const reconnectWebrtc = (globalDispatch, spaceID, targetUser) => {
    connect.emit('check_ready', { spaceID, targetList: [targetUser] });
    globalDispatch(
        setWebRTCUser({
            user_id: targetUser,
            isConnecting: true,
        }),
    );
};

export const disconnectWebrtc = userID => {
    try {
        if (userID) {
            console.log(`clearing ${userID}'s webrtc`);

            //closing channel
            dataChannels[userID].close();
            peerConnections[userID].close();

            updateConnectionStatus(userID);

            //clear memory
            delete dataChannels[userID];
            delete peerConnections[userID];
            delete connectionStatus[userID];
        } else {
            console.log(`clearing all webrtc`);

            for (const userID in peerConnections) {
                peerConnections[userID].close();

                delete peerConnections[userID];
            }
            for (const userID in dataChannels) {
                dataChannels[userID].close();

                delete dataChannels[userID];
            }

            connectionStatus = {};
        }
    } catch (e) {
        console.log('(ERROR)' + e.message);
    }
};

export const testDisconnectWebrtc = () => {
    try {
        for (const userID in dataChannels) {
            console.log(`disconnecting data channel with user ${userID}`);
            dataChannels[userID].close();
            // delete dataChannels[userID];
        }

        for (const userID in peerConnections) {
            console.log(`disconnecting peer connection with user ${userID}`);
            peerConnections[userID].close();
            // delete peerConnections[userID];
        }
    } catch (error) {
        console.log('(ERROR)' + error.message);
    }
};

export const testReconnectWebrtc = spaceID => {
    try {
        let targetList = [];
        for (const userID in connectionStatus) {
            if (userID != selfID) {
                delete dataChannels[userID];
                delete peerConnections[userID];

                targetList.push(userID);
            }
        }

        console.log(`reconnecting peer connection with user ${targetList.toString()}`);
        connect.emit('check_ready', { spaceID, targetList });
    } catch (error) {
        console.log('(ERROR)' + error.message);
    }
};
