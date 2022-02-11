import { io } from 'socket.io-client';
import { addStream, updateStream } from '../../actions';

let connect = null;
export const subscribeConnection = (
    space_id,
    currentUser,
    peerConnections,
    dataChannels,
    disconnectWebrtc
) => {
    connect = io.connect(``, { path: '/socket.io/webrtc' });

    connect.on('connect', () => {
        console.log('connected');
    });

    connect.on('joined', data => {
        let spaceID = data.spaceID;
        connect.emit('check_ready', { spaceID: spaceID });
    });

    connect.on('relay_candidate', function (event) {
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

            // set remote desc
            peerConnections.current[other].setRemoteDescription(new RTCSessionDescription(sdp));
            console.log(`set remote description with user : ${other}`);

            // join data channel

            peerConnections.current[other].ondatachannel = function (event) {
                console.log(`join data channel with user : ${other}`);
                dataChannels.current[other] = event.channel;

                registerDataChannelCallback(other, dataChannels);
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
        peerConnections.current[other].setRemoteDescription(new RTCSessionDescription(sdp));
    });

    connect.on('leave', function (data) {
        // let spaceID = data.spaceID;
        let userID = data.userID;

        // state.current = STATE_LEFT;

        disconnectWebrtc(userID, currentUser, peerConnections, dataChannels);

        console.log(`${userID} left space`);
    });
};

export const joinWebrtc = (spaceID, userID) => {
    console.log('join space');
    connect.emit('join', { spaceID: spaceID, userID: userID });
};

export const unsubscribeConnection = () => {
    if(connect)
    connect.disconnect();
};

export const peerConnectionSocket = (
    dispatch,
    currentUser,
    spaceID,
    iceServers,
    peerConnections,
    localStream,
    streams,
    has_control
) => {
    connect.on('request_pc', data => {
        console.log(data, 'request pc');
        let other = data.other;

        const onicecandidate = event => {
            console.log('ice candidate');
            if (event.candidate) {
                console.log('emitting icecandidate');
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

        const onRemoteStreamReceived = (event, targetID, dispatch,has_control) => {
            let stream = streams.find(element => element.user_id === targetID);

            if (stream === undefined) {
                stream = {};
                stream.user_id = targetID;
                stream.has_control = has_control;
                stream.remoteStream = event.streams[0];
                dispatch(addStream(stream));
            } else {
                stream.remoteStream = event.streams[0];
                dispatch(updateStream(stream));
            }
        };

        const createPeerConnection = (targetUser, localStream,has_control) => {
            try {
                if (currentUser != targetUser && !peerConnections.current[targetUser]) {
                    // create peer connection
                    peerConnections.current[targetUser] = new RTCPeerConnection(iceServers);
                }

                peerConnections.current[targetUser].onicecandidate = event => onicecandidate(event);
                peerConnections.current[targetUser].ontrack = async event =>
                    onRemoteStreamReceived(event, targetUser, dispatch, has_control);
                localStream.getTracks().forEach(track => {
                    peerConnections.current[targetUser].addTrack(track, localStream);
                });
            } catch (e) {
                console.log('Error:', e);
            }
        };

        createPeerConnection(other, localStream,has_control);
    });
};

export const leaveConnectSokcet = (spaceID, userID) => {
    connect.emit('leave', spaceID, userID);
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

        peerConnections.current[other].addIceCandidate(iceCandidate);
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
        peerConnections.current[other]
            .createOffer(offerOptions)
            .then(sessionDescription => {
                console.log('set local description', 'create offer', sessionDescription);
                peerConnections.current[other].setLocalDescription(sessionDescription);

                connect.emit('offer', {
                    type: 'offer',
                    sdp: sessionDescription.sdp,
                    type: sessionDescription.type,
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

        peerConnections.current[other]
            .createAnswer()
            .then(sessionDescription => {
                // console.log("set local description", sessionDescription);
                peerConnections.current[other].setLocalDescription(sessionDescription);
                console.log(`answer sent to user : ${other}`);
                connect.emit('answer', {
                    type: 'answer',
                    sdp: sessionDescription.sdp,
                    type: sessionDescription.type,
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

function createDataChannel(targetUser, currentUser, peerConnections, dataChannels) {
    //check existance
    if (currentUser !== targetUser && !dataChannels.current[targetUser]) {
        try {
            console.log(`data channel created with user : ${targetUser}`);

            dataChannels.current[targetUser] =
                peerConnections.current[targetUser].createDataChannel('message');

            registerDataChannelCallback(targetUser, dataChannels);
        } catch (e) {
            console.log('(ERROR)' + e.message);
        }
    }
}

function registerDataChannelCallback(id, dataChannels) {
    // add event handlers
    dataChannels.current[id].onopen = event => onChannelStateChange(event, id, dataChannels);
    dataChannels.current[id].onclose = event => onChannelStateChange(event, id, dataChannels);
}

function onChannelStateChange(event, id, dataChannels) {
    if (dataChannels.current[id]) {
        const readyState = dataChannels.current[id].readyState;
        console.log('Send channel state is: ' + readyState);
        if (readyState === 'open') {
            console.log(`Channel opened with user : ${id}`);
            // do enable buttons if needed
        } else {
            console.log(`Channel closed with user : ${id}`);
            // do disable buttons if needed
            dataChannels.current[id].close();
            delete dataChannels.current[id];
        }
    }
}
