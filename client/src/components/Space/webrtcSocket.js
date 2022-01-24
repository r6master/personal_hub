import { io } from 'socket.io-client';

let connect = null

export const subscribeConnection = () => {
    connect = io.connect(``,{path: '/socket.io'});
      
    connect.on('connect',()=>{console.log('connected')})
     
    connect.on('joined',(data)=>{
        let spaceID = data.spaceID
        console.log(spaceID,'space', data.userID)
        connect.emit("check_ready", {spaceID})
        })  

       
}

export const joinWebrtc = (spaceID, userID) => {
    connect.emit('join',{ spaceID:spaceID,userID:userID})
}

export const unsubscribeConnection = () => {
    connect.disconnect();
}

export const peerConnectionSocket = (currentUser, spaceID, iceServers, peerConnections ,localStream) => {
    connect.on("request_pc",(data)=>{
        console.log(data,'request pc')
        let other = data.other;
        console.log('current user',currentUser)
        console.log('other',other)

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
            console.log(remoteStream,'remote Stream')
          
            // registerRemoteStream(targetID, remoteStream)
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
                // console.log(targetUser,'target peer')
            } catch(e){
                console.log("Error:", e)
            }
        }

        createPeerConnection(other ,localStream);
    })
}

export const addCandidate = (peerConnections) => {

    function createCandidate(event) {
        try {
          // let from = event.from;
          let other = event.other;
            
          let iceCandidate = new RTCIceCandidate({
            sdpMLineIndex: event.label,
            candidate: event.candidate,
          });

          peerConnections.current[other].addIceCandidate(iceCandidate);
          console.log('IceCandidate:', iceCandidate)
        } catch (e) {
          console.log("(ERROR)" + e.message)
        }
      }

    connect.on("relay_candidate", function (event) {
        createCandidate(event);
      });
}

export const leaveConnectSokcet = (spaceID, userID) => {
    connect.emit('leave',spaceID,userID)
}

export const offerRequest = (spaceID, currentUser, peerConnections) => {
    connect.on("request_offer", function (data) {
        let other = data.other;
  
        // create data channel
        // createDataChannel(other);
  

        function createOffer(spaceID, target, other) {
            const offerOptions = {
              offerToReceiveAudio: 1,
              offerToReceiveVideo: 1,
            };
        
            console.log("creating offer...");
        
            if (currentUser !== other) {
              peerConnections.current[other]
                .createOffer(offerOptions)
                .then((sessionDescription) => {
                    console.log("set local description");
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

        // create offer
        createOffer(spaceID, currentUser, other);
      });
}