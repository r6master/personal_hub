import { io } from 'socket.io-client';

let connect = null

export const subscribeConnection = (space_id, currentUser, peerConnections, dataChannels, disconnectWebrtc) => {
    connect = io.connect(``,{path: '/socket.io/webrtc'});
      

    connect.on('connect',()=>{console.log('connected')})
     

    connect.on('joined',(data)=>{
        let spaceID = data.spaceID
        connect.emit("check_ready", {spaceID})
        })  

    connect.on("relay_candidate", function (event) {
      createCandidate(event,peerConnections);
    })


    connect.on("request_offer", function (data) {
      let other = data.other;
      // create data channel
      createDataChannel(other,currentUser, peerConnections,dataChannels);

      // create offer
      createOffer(space_id, currentUser, other,peerConnections, peerConnections, dataChannels);
    });


    connect.on("relay_offer",async function (event) {
      try {
        let target = event.target;
        let other = event.other;
        let sdp = {sdp: event.sdp, type: event.type};

        console.log(`received an offer from ${other}`);

        // set remote desc
        peerConnections.current[other].setRemoteDescription(
          new RTCSessionDescription(sdp)
        );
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
        console.log("(ERROR)" + e.message);
      }
    });


    connect.on("relay_answer", function (event) {
      // let from = event.from;
      let other = event.other;
      let sdp = {sdp:event.sdp, type:event.type};

      console.log(`received an answer from user : ${other}`);
     
      // set remote desc
      peerConnections.current[other].setRemoteDescription(
        new RTCSessionDescription(sdp)
      );
    });


    connect.on("leave", function (data) {
      // let spaceID = data.spaceID;
      let userID = data.userID;

      // state.current = STATE_LEFT;

      disconnectWebrtc(userID , currentUser, peerConnections, dataChannels);

      console.log(`${userID} left space`);
    });
}



export const joinWebrtc = (spaceID, userID) => {
  console.log('join space')
    connect.emit('join',{ spaceID:spaceID,userID:userID})
}


export const unsubscribeConnection = () => {
    connect.disconnect();
}


export const peerConnectionSocket = (currentUser, spaceID, iceServers, peerConnections ,localStream) => {
    connect.on("request_pc",(data)=>{
        console.log(data,'request pc')
        let other = data.other;
  
        const onicecandidate = (event) =>{
            console.log('ice candidate')
            if(event.candidate){
                console.log('emitting icecandidate')
                connect.emit('candidate',{
                    type:'candidate',
                    label: event.candidate.sdpMLineIndex,
                    id: event.candidate.sdpMid,
                    candidate: event.candidate.candidate,
                    spaceID: spaceID,
                    other: other, 
                    target: currentUser
                })
            }
        }

        const onRemoteStreamReceived =(event,targetID)=>{
           let [remoteStream] = event.streams;
           // console.log(remoteStream,'remote Stream')
           const masterVideo = remoteStream.getVideoTracks()
           registerRemoteStream(targetID, remoteStream, masterVideo)
        }

        const createPeerConnection = (targetUser, localStream) =>{
            try{
                if(currentUser != targetUser &&
                !peerConnections.current[targetUser]
                ) {
                   // create peer connection
                   peerConnections.current[targetUser]= new RTCPeerConnection(iceServers); 
                }
                
                console.log(peerConnections,'peerConnection')
                peerConnections.current[targetUser].onicecandidate = (event) => onicecandidate(event);
                peerConnections.current[targetUser].ontrack = async (event) => onRemoteStreamReceived(event, targetUser);
                localStream.getTracks().forEach((track)=>{
                    if(peerConnections.current[targetUser].getSenders().length === 0){
                    peerConnections.current[targetUser].addTrack(track, localStream)
                    console.log(peerConnections.current[targetUser].getSenders())
               
                }
            })
      
            } catch(e){
                console.log("Error:", e)
            }
        }

        createPeerConnection(other ,localStream);
    })
}



export const leaveConnectSokcet = (spaceID, userID) => {
    connect.emit('leave',spaceID,userID)
}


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
      console.log("(ERROR)" + e.message)
    }
  }

 function createOffer(spaceID, target, other, peerConnections) {
 
  const offerOptions = {
    offerToReceiveAudio: 1,
    offerToReceiveVideo: 1,
  };

  console.log("creating offer...");

  if (target !== other) {
    peerConnections.current[other]
      .createOffer(offerOptions)
      .then((sessionDescription) => {
          console.log("set local description",'create offer', sessionDescription);
        peerConnections.current[other].setLocalDescription(
          sessionDescription
        );
        
        connect.emit("offer", {
          type: "offer",
          sdp: sessionDescription.sdp,
          type: sessionDescription.type,
          spaceID: spaceID,
          target,
          other,
        });
      })
      .catch((e) => {
        console.log(
          `(ERROR)Offer, Failed to create session description: ${e.toString()}`
        );
      });
  }
}   


  function createAnswer (spaceID, other, target,peerConnections) {
  try {
    console.log("create answer...");

    peerConnections.current[other]
      .createAnswer()
      .then((sessionDescription) => {
        // console.log("set local description", sessionDescription);
        peerConnections.current[other].setLocalDescription(
          sessionDescription
        );
        console.log(`answer sent to user : ${other}`);
        connect.emit("answer", {
          type: "answer",
          sdp: sessionDescription.sdp,
          type: sessionDescription.type,
          spaceID: spaceID,
          other,
          target,
        });
      })
      .catch((error) => {
        console.log(error);
      });
  } catch (e) {
    console.log(
      `(ERROR)Answer, Failed to create session description: ${e.toString()}`
    );
  }
}

function createDataChannel(targetUser,currentUser, peerConnections, dataChannels) {
  //check existance
  if (
    currentUser !== targetUser &&
    !dataChannels.current[targetUser]
  ) {
    try {
      console.log(`data channel created with user : ${targetUser}`);

      dataChannels.current[targetUser] =
        peerConnections.current[targetUser].createDataChannel("message");

      registerDataChannelCallback(targetUser, dataChannels);
    } catch (e) {
      console.log("(ERROR)" + e.message);
    }
  }
}

const registerRemoteStream = (targetID, remoteStream, masterVideo) => {

  if(masterVideo.length === 1){

      addVideo(targetID, remoteStream)
  } else {
    addAudio(targetID, remoteStream)
  }
}

const addVideo = (targetID, remoteStream, isMaster) => {
  let vidElement = document.createElement("video");
  vidElement.setAttribute("id", "vid_" + targetID);
  vidElement.setAttribute("autoplay", "");
  vidElement.setAttribute("muted", "");
  vidElement.setAttribute("playsinline", "");
  vidElement.srcObject = remoteStream;

  let vidContainer = document.createElement("div");
  vidContainer.setAttribute("id", `remoteMedia_${targetID}`);
  // vidContainer.setAttribute("id", `remoteVideo_${targetID}`);
  vidContainer.setAttribute("class", `mediaContainer master`);
  vidContainer.appendChild(vidElement);
  document.getElementById("media").appendChild(vidContainer);
}

const addAudio = (targetID, remoteStream, isMaster) => {
  let audElement = document.createElement("audio");
  audElement.setAttribute("id", "aud_" + targetID);
  audElement.setAttribute("autoplay", "");
  audElement.srcObject = remoteStream;

  let audContainer = document.createElement("div");
  audContainer.setAttribute("id", `remoteMedia_${targetID}`);
  // audContainer.setAttribute("id", `remoteAudio_${targetID}`);
  audContainer.setAttribute("class", `guest`);
  audContainer.appendChild(audElement);
  document.getElementById("media").appendChild(audContainer);
}

function registerDataChannelCallback(id, dataChannels) {
  // add event handlers
  dataChannels.current[id].onopen = (event) =>
    onChannelStateChange(event, id, dataChannels);
  dataChannels.current[id].onclose = (event) =>
    onChannelStateChange(event, id, dataChannels);
  // dataChannels.current[id].onmessage = (event) =>
  //   onChannelMessageReceive(event, id);
}

function onChannelStateChange(event, id, dataChannels) {
  if (dataChannels.current[id]) {
    const readyState = dataChannels.current[id].readyState;
    console.log("Send channel state is: " + readyState);
    if (readyState === "open") {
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

export function removeVideoElement(id) {
  if (document.querySelectorAll(`#remoteMedia_${id}`).length > 0) {
    document
      .getElementById("media")
      .removeChild(document.getElementById("remoteMedia_" + id));
  }
}


export const openCamera =async (cameraId, minWidth, minHeight, maxFrame) => {
  const consttraints = {
      'audio' : true,
      'video' : {
          'deviceId' : cameraId,
          'width' : {'min' : minWidth},
          'height' : {'min' : minHeight},
          'frameRate' : {'min': maxFrame}
      }
  }
  return await navigator.mediaDevices.getUserMedia(consttraints)
}

export const audioOnly = async () => {
  const consttraints = {
      'audio' : true,
      'video' : false
  }
  return await navigator.mediaDevices.getUserMedia(consttraints)
}