// import * as types from './type';
// import { io } from 'socket.io-client';
// import { v4 as uuid_v4 } from 'uuid';
// import { updateSpaceUser } from '../../actions';
// import { store } from '../../index';

// const MAX_RECONNECT = 3;
// let connect = null;
// let peerConnections = {};
// let dataChannels = {};
// let globalDispatch = null;
// let connectionStatus = {};
// let selfID = null;
// let sampleData = null;

// const iceServers = {
//     iceServers: [
//         {
//             urls: process.env.REACT_APP_MOZILLA_STUN_URL,
//         },
//         {
//             urls: process.env.REACT_APP_GOOGLE_STUN_URL,
//         },
//         {
//             urls: process.env.REACT_APP_BECAUSEWHYNOT_STUN_URL,
//         },
//         {
//             urls: process.env.REACT_APP_TURN_URL,
//             credential: process.env.REACT_APP_TURN_CREDENTIAL,
//             username: process.env.REACT_APP_TURN_USERNAME,
//         },
//     ],
// };

// export const subscribeWebRtcSocket = (dispatch, space_id, currentUser) => {
//     connect = io.connect(process.env.REACT_APP_WEBRTC_SOCKET)
//     connect.on('connect', () => {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('webrtc socket connected');
//         }
//         globalDispatch = dispatch;
//     });

//     connect.on('joined', data => {
//         const spaceID = data.spaceID;
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('joined' + JSON.stringify(data));
//         }
//         connect.emit('check_ready', { spaceID: spaceID });

//         //create user connection status
//         selfID = data.userID;
//         createUserConnectionStatus(selfID);
//         let attendees = store.getState().space.users.attendees;

//         let user = {
//             [data.userID]: {
//                 ...attendees[data.userID],
//                 status: {
//                     ...attendees[data.userID]?.status,
//                     networkWebrtc: 'connected',
//                 },
//             },
//         };

//         globalDispatch(updateSpaceUser(user));
//     });

//     connect.on('relay_candidate', function (event) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('relay_candidate' + JSON.stringify(event));
//         }
//         // checking turn
//         if (event.candidate.indexOf('typ relay') > -1) {
//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log(`using turn : ${event.other}`);
//             }
//             updateConnectionStatus(event.other);
//         }

//         createCandidate(event, peerConnections);
//     });

//     connect.on('request_offer', function (data) {
//         let other = data.other;
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('request_offer' + JSON.stringify(data));
//         }

//         // create data channel
//         createDataChannel(other, currentUser, peerConnections, dataChannels);

//         // create offer
//         createOffer(space_id, currentUser, other, peerConnections, peerConnections, dataChannels);
//     });

//     connect.on('relay_offer', async function (event) {
//         try {
//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log('relay_offer' + JSON.stringify(event));
//             }

//             let target = event.target;
//             let other = event.other;
//             let sdp = { sdp: event.sdp, type: event.type };

//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log(`received an offer from ${other}`);
//             }

//             //create user connection status
//             createUserConnectionStatus(other);

//             // set remote desc
//             peerConnections[other].setRemoteDescription(new RTCSessionDescription(sdp));
//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log(`set remote description with user : ${other}`);
//             }

//             // join data channel
//             if (!peerConnections[other].ondatachannel) {
//                 peerConnections[other].ondatachannel = function (event) {
//                     dataChannels[other] = event.channel;

//                     registerDataChannelCallback(target, other, dataChannels);
//                 };
//             }

//             // answer : cross from and to
//             await createAnswer(space_id, other, target, peerConnections);
//         } catch (e) {
//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log('(ERROR)' + e.message);
//             }
//         }
//     });

//     connect.on('relay_answer', function (event) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('relay_answer' + JSON.stringify(event));
//         }

//         // let from = event.from;
//         let other = event.other;
//         let sdp = { sdp: event.sdp, type: event.type };

//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log(`received an answer from user : ${other}`);
//         }

//         // set remote desc
//         peerConnections[other].setRemoteDescription(new RTCSessionDescription(sdp));
//     });

//     connect.on('leave', function (data) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('leave' + JSON.stringify(data));
//         }

//         let userID = data.userID;

//         disconnectWebrtc(data.userID);

//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log(`user left space : ${userID}`);
//         }
//     });

//     connect.on('disconnect', () => {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('webRTC socket disconnected');
//         }
//     });

//     connect.on('error', event => {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log(event);
//         }
//     });
// };

// export const joinWebRTC = (spaceID, userID) => {
//     if (!connect) return;
//     if (process.env.REACT_APP_START_TYPE === 'development') {
//         console.log('joining space');
//     }
//     connect.emit('join', { spaceID: spaceID, userID: userID });
// };

// export const unsubscribeWebRtcSocket = currentUser => {
//     if (connect) connect.disconnect();
// };

// export const peerConnectionSocket = (dispatch, currentUser, spaceID, localStream) => {
//     connect.on('request_pc', data => {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log(JSON.stringify(data), 'requesting peer connection');
//         }
//         console.log({ data });
//         let other = data.other;
//         globalDispatch = dispatch;

//         const onicecandidate = event => {
//             if (event.candidate) {
//                 if (process.env.REACT_APP_START_TYPE === 'development') {
//                     console.log(`received my ice candidate`);
//                 }

//                 // checking turn
//                 if (event.candidate.candidate.indexOf('typ relay') > -1) {
//                     if (process.env.REACT_APP_START_TYPE === 'development') {
//                         console.log(`using turn : ${currentUser}`);
//                     }

//                     updateConnectionStatus(currentUser, true);
//                 }

//                 connect.emit('candidate', {
//                     type: 'candidate',
//                     label: event.candidate.sdpMLineIndex,
//                     id: event.candidate.sdpMid,
//                     candidate: event.candidate.candidate,
//                     spaceID: spaceID,
//                     other: other,
//                     target: currentUser,
//                 });
//             }
//         };

//         const onRemoteStreamReceived = (event, targetID, dispatch) => {
//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log(`remote stream received from :${targetID}`);
//             }

//             let attendees = store.getState().space.users.attendees;

//             let user = null;
//             if (event.track.kind === 'audio') {
//                 user = {
//                     [targetID]: {
//                         ...attendees[targetID],
//                         status: {
//                             ...attendees[targetID]?.status,
//                             audioTrack: event.track,
//                         },
//                     },
//                 };

//                 globalDispatch(updateSpaceUser(user));
//             }

//             if (event.track.kind === 'video') {
//                 user = {
//                     [targetID]: {
//                         ...attendees[targetID],
//                         status: {
//                             ...attendees[targetID].status,
//                             videoTrack: event.track,
//                         },
//                     },
//                 };
//                 globalDispatch(updateSpaceUser(user));
//             }
//         };

//         const createPeerConnection = (targetUser, localStream) => {
//             try {
//                 if (peerConnections[targetUser]) {
//                     peerConnections[targetUser].close();
//                     delete peerConnections[targetUser];
//                 }
//                 if (currentUser !== targetUser && !peerConnections[targetUser]) {
//                     // create peer connection
//                     peerConnections[targetUser] = new RTCPeerConnection(iceServers);
//                 }

//                 if (!peerConnections[targetUser].onicecandidate) {
//                     peerConnections[targetUser].onicecandidate = event => onicecandidate(event);
//                 }

//                 if (!peerConnections[targetUser].oniceconnectionstatechange) {
//                     peerConnections[targetUser].oniceconnectionstatechange = () =>
//                         onICEConnectionStateChange(spaceID, targetUser);
//                 }
//                 if (!peerConnections[targetUser].ontrack) {
//                     peerConnections[targetUser].ontrack = async event => {
//                         onRemoteStreamReceived(event, targetUser, dispatch);
//                     };
//                 }
//                 localStream.getTracks().forEach(track => {
//                     peerConnections[targetUser].addTrack(track);
//                 });
//             } catch (error) {
//                 if (process.env.REACT_APP_START_TYPE === 'development') {
//                     console.log('Error:', error.message);
//                 }
//             }
//         };

//         createPeerConnection(other, localStream);
//     });
// };

// export const leaveWebRtcSokcet = (spaceID, userID) => {
//     if (!connect) return;
//     if (process.env.REACT_APP_START_TYPE === 'development') {
//         console.log('leaving space');
//     }

//     connect.emit('leave', spaceID, userID);

//     disconnectWebrtc();
// };

// const createUserConnectionStatus = userID => {
//     if (!connectionStatus[userID]) {
//         let status = {
//             isUsingTurn: false,
//             isPeerConnection: false,
//             isDataChannel: false,
//             connectConut: 0,
//         };

//         connectionStatus[userID] = status;
//     }
// };

// const updateConnectionStatus = (userID, isUsingTurn) => {
//     try {
//         if (userID !== null) {
//             createUserConnectionStatus(userID);

//             //check turn
//             if (isUsingTurn !== null) {
//                 connectionStatus[userID].isUsingTurn = isUsingTurn;
//             }

//             //check peer connection
//             if (
//                 peerConnections[userID] &&
//                 peerConnections[userID].iceConnectionState === 'connected'
//             ) {
//                 connectionStatus[userID].isPeerConnection = true;

//                 //check my status
//                 if (connectionStatus[selfID].isPeerConnection === false) {
//                     connectionStatus[selfID].isPeerConnection = true;
//                 }
//             } else {
//                 connectionStatus[userID].isPeerConnection = false;
//             }

//             //check data channel
//             if (dataChannels[userID] && dataChannels[userID].readyState === 'open') {
//                 connectionStatus[userID].isDataChannel = true;

//                 //check my status
//                 if (connectionStatus[selfID].isDataChannel === false) {
//                     connectionStatus[selfID].isDataChannel = true;
//                 }
//             } else {
//                 connectionStatus[userID].isDataChannel = false;
//             }

//             // other user
//             let attendees = store.getState().space.users.attendees;
//             let user = {
//                 [userID]: {
//                     ...attendees[userID],
//                     status: {
//                         ...attendees[userID].status,
//                         networkStream: connectionStatus[userID].isPeerConnection
//                             ? 'connected'
//                             : 'disconnected',
//                     },
//                 },
//             };
//             globalDispatch(updateSpaceUser(user));

//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log(
//                     `user(${userID}) connection status updated : ${JSON.stringify(
//                         connectionStatus[userID],
//                     )}`,
//                 );
//             }
//         }
//     } catch (e) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('(ERROR)' + e.message);
//         }
//     }
// };

// /*********************************************
//  * CUSTOM FUNCTION
//  *********************************************/
// function createCandidate(event, peerConnections) {
//     if (process.env.REACT_APP_START_TYPE === 'development') {
//         console.log(`received other user's ice candidate`);
//     }
//     try {
//         let other = event.other;

//         let iceCandidate = new RTCIceCandidate({
//             sdpMLineIndex: event.label,
//             candidate: event.candidate,
//         });

//         peerConnections[other].addIceCandidate(iceCandidate);
//     } catch (e) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('(ERROR)' + e.message);
//         }
//     }
// }

// function createOffer(spaceID, target, other, peerConnections) {
//     const offerOptions = {
//         offerToReceiveAudio: 1,
//         offerToReceiveVideo: 1,
//     };

//     if (process.env.REACT_APP_START_TYPE === 'development') {
//         console.log('creating offer...');
//     }

//     if (target !== other) {
//         if (!peerConnections[other]) return;
//         peerConnections[other]
//             .createOffer(offerOptions)
//             .then(sessionDescription => {
//                 if (process.env.REACT_APP_START_TYPE === 'development') {
//                     console.log('set local description', 'create offer', sessionDescription);
//                 }
//                 peerConnections[other].setLocalDescription(sessionDescription);

//                 connect.emit('offer', {
//                     type: 'offer',
//                     sdp: sessionDescription.sdp,
//                     spaceID: spaceID,
//                     target,
//                     other,
//                 });
//             })
//             .catch(e => {
//                 if (process.env.REACT_APP_START_TYPE === 'development') {
//                     console.log(`(ERROR)Offer, Failed to create session description: ${e.message}`);
//                 }
//             });
//     }
// }

// function createAnswer(spaceID, other, target, peerConnections) {
//     try {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('create answer...');
//         }

//         peerConnections[other]
//             .createAnswer()
//             .then(sessionDescription => {
//                 peerConnections[other].setLocalDescription(sessionDescription);
//                 if (process.env.REACT_APP_START_TYPE === 'development') {
//                     console.log(`answer sent to user : ${other}`);
//                 }
//                 connect.emit('answer', {
//                     type: 'answer',
//                     sdp: sessionDescription.sdp,
//                     spaceID: spaceID,
//                     other,
//                     target,
//                 });
//             })
//             .catch(error => {
//                 if (process.env.REACT_APP_START_TYPE === 'development') {
//                     console.log(error.message);
//                 }
//             });
//     } catch (e) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log(`(ERROR)Answer, Failed to create session description: ${e.toString()}`);
//         }
//     }
// }

// export function sendDataDataChannel(data, user_id) {
//     try {
//         if (user_id) {
//             dataChannels[user_id].send(data);
//         } else {
//             let channelIDs = Object.keys(dataChannels);
//             for (let i = 0; i < channelIDs.length; i++) {
//                 let id = channelIDs[i];
//                 if (dataChannels[id]) {
//                     dataChannels[id].send(data);
//                 }
//             }
//         }
//     } catch (e) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('(ERROR)' + e.message);
//         }
//     }
// }

// function onChannelMessageReceive(event, targetUser) {
//     try {
//     } catch (e) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('(ERROR)' + e.message);
//         }
//     }
// }

// export const testDatachannelPing = (data, user_id) => {
//     sampleData = data;
//     let time = new Date().getTime();
//     let result = {
//         id: uuid_v4(),
//         mode: types.TEST_PING,
//         timestamp: time,
//         data: data,
//     };
//     sendDataDataChannel(JSON.stringify(result), user_id);
// };

// function createDataChannel(targetUser, currentUser, peerConnections, dataChannels) {
//     //check existance
//     if (dataChannels[targetUser]) {
//         dataChannels[targetUser].close();
//         delete dataChannels[targetUser];
//     }

//     if (
//         currentUser !== targetUser &&
//         (!dataChannels[targetUser] || dataChannels[targetUser].readyState === 'closed')
//     ) {
//         try {
//             dataChannels[targetUser] = peerConnections[targetUser].createDataChannel('data');
//             registerDataChannelCallback(currentUser, targetUser, dataChannels);
//         } catch (e) {
//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log('(ERROR)' + e.message);
//             }
//         }
//     }
// }

// function registerDataChannelCallback(currentUser, targetUser, dataChannels) {
//     if (process.env.REACT_APP_START_TYPE === 'development') {
//         console.log(`registering data channel`);
//     }

//     // add event handlers
//     dataChannels[targetUser].onopen = event =>
//         onChannelStateChange(event, currentUser, targetUser, dataChannels);
//     dataChannels[targetUser].onclose = event =>
//         onChannelStateChange(event, currentUser, targetUser, dataChannels);
//     dataChannels[targetUser].onmessage = event => onChannelMessageReceive(event, targetUser);
// }

// function onChannelStateChange(event, currentUser, targetUser, dataChannels) {
//     if (dataChannels[targetUser]) {
//         const readyState = dataChannels[targetUser].readyState;
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log(`Data channel state : ${readyState} with ${targetUser}`);
//         }

//         updateConnectionStatus(targetUser);
//     }
// }

// function onICEConnectionStateChange(spaceID, targetUser) {
//     if (!peerConnections || !peerConnections[targetUser]) return;
//     /*
//     status : checking, connected, failed, disconnected, closed
//     */
//     const readyState = peerConnections[targetUser].iceConnectionState;

//     if (process.env.REACT_APP_START_TYPE === 'development') {
//         console.log(`peer connection status : ${readyState} (with ${targetUser})`);
//     }
//     if (readyState === 'connected') {
//         connectionStatus[targetUser].connectConut = MAX_RECONNECT;
//     } else if (
//         readyState === 'failed' &&
//         connectionStatus[targetUser].connectConut < MAX_RECONNECT
//     ) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log(`reconnect peer connection with ${targetUser})`);
//         }

//         connectionStatus[targetUser].connectConut += 1;

//         connect.emit('check_ready', { spaceID, targetList: [targetUser] });
//     } else if (readyState === 'closed') {
//         dataChannels[targetUser].close();
//         peerConnections[targetUser].close();

//         delete dataChannels[targetUser];
//         delete peerConnections[targetUser];
//     }
//     updateConnectionStatus(targetUser);
// }

// export const reconnectWebrtc = (globalDispatch, spaceID, targetUser) => {
//     if (!connect) return;
//     connect.emit('check_ready', { spaceID, targetList: [targetUser] });
// };

// export const disconnectWebrtc = userID => {
//     try {
//         if (userID) {
//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log(`clearing ${userID}'s webrtc`);
//             }

//             //closing channel
//             dataChannels[userID].close();
//             peerConnections[userID].close();

//             updateConnectionStatus(userID);

//             //clear memory
//             delete dataChannels[userID];
//             delete peerConnections[userID];
//             delete connectionStatus[userID];
//         } else {
//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log(`clearing all webrtc`);
//             }

//             for (const userID in peerConnections) {
//                 peerConnections[userID].close();

//                 delete peerConnections[userID];
//             }
//             for (const userID in dataChannels) {
//                 dataChannels[userID].close();

//                 delete dataChannels[userID];
//             }

//             connectionStatus = {};
//         }
//     } catch (e) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('(ERROR)' + e.message);
//         }
//     }
// };

// export const testDisconnectWebrtc = () => {
//     try {
//         for (const userID in dataChannels) {
//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log(`disconnecting data channel with user ${userID}`);
//             }
//             dataChannels[userID].close();
//         }

//         for (const userID in peerConnections) {
//             if (process.env.REACT_APP_START_TYPE === 'development') {
//                 console.log(`disconnecting peer connection with user ${userID}`);
//             }
//             peerConnections[userID].close();
//         }
//     } catch (error) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('(ERROR)' + error.message);
//         }
//     }
// };

// export const changeTrack = videoTrack => {
//     try {
//         let pcs = Object.keys(peerConnections);

//         pcs.forEach(id => {
//             let pc = peerConnections[id];
//             var sender = pc.getSenders().find(function (s) {
//                 return s.track.kind === videoTrack.kind;
//             });
//             sender.replaceTrack(videoTrack);
//         });
//     } catch (error) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('(ERROR)' + error.message);
//         }
//     }
// };

// export const testReconnectWebrtc = spaceID => {
//     try {
//         if (!connect) return;
//         let targetList = [];
//         for (const userID in connectionStatus) {
//             if (userID !== selfID) {
//                 delete dataChannels[userID];
//                 delete peerConnections[userID];

//                 targetList.push(userID);
//             }
//         }

//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log(`reconnecting peer connection with user ${targetList.toString()}`);
//         }
//         connect.emit('check_ready', { spaceID, targetList });
//     } catch (error) {
//         if (process.env.REACT_APP_START_TYPE === 'development') {
//             console.log('(ERROR)' + error.message);
//         }
//     }
// };
