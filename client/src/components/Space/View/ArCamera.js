import React, { useRef, useState } from 'react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { audioOnly, joinWebrtc, openCamera, peerConnectionSocket, subscribeConnection } from '../webrtcSocket';
import '../Style/ArCamera.css'
// import adapter from "webrtc-adapter";


const ArCamera = (props) => {
  
    const {dataChannels, peerConnections, entryUsers, disconnectWebrtc} = props
    const { space_id } = useParams();
    const current_user = useSelector(state => state.current_user);
    const videoStream = useRef({})
    const audioStream = useRef({})
    const [localStream, setLocalStream] = useState(null)


    const iceServers = {
        iceServers: [
          { urls: "stun:stun.services.mozilla.com" },
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun.because-why-not.com:443" },
          {
            urls: "turn:turn1.zinnotech.com",
            credential: "zinnortc",
            username: "zinnortcpw",
          },
        ],
      };


 
// check if entry user is the master
useEffect(async()=>{

    if(entryUsers.current.has_control){
        videoStream.current.srcObject = await registerLocalStream('video') 
        // setIsVideo(true)
    } else { 
        audioStream.current.srcObject = await registerLocalStream('audio')
   
    }
 },[])


useEffect(()=>{
    if(localStream){
        subscribeConnection(space_id, current_user.data.id, peerConnections, dataChannels, disconnectWebrtc)
        joinWebrtc( space_id, current_user.data.id)
        peerConnectionSocket(current_user.data.id ,space_id ,iceServers, peerConnections, localStream)
    }
},[localStream])
 
    const getConnectedDevices = async(type) =>{
        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.filter(device => device.kind === type)
    }

    // const openCamera =async (cameraId, minWidth, minHeight, maxFrame) => {
    //     const consttraints = {
    //         'audio' : true,
    //         'video' : {
    //             'deviceId' : cameraId,
    //             'width' : {'min' : minWidth},
    //             'height' : {'min' : minHeight},
    //             'frameRate' : {'min': maxFrame}
    //         }
    //     }
    //     return await navigator.mediaDevices.getUserMedia(consttraints)
    // }
    // const audioOnly = async () => {
    //     const consttraints = {
    //         'audio' : true,
    //         'video' : false
    //     }
    //     return await navigator.mediaDevices.getUserMedia(consttraints)
    // }

    // inputType = ['video,'audio']
    const getLocalStream = async(inputType) => {
        const cameras = await getConnectedDevices('videoinput')
        if(cameras && cameras.length > 0) {
            if(inputType === 'video'){
                const stream = await openCamera(cameras[0].deviceId)
                return stream;
            } else if(inputType === 'audio'){  
                const stream = await audioOnly(cameras[0].deviceId)
                return stream;
                    }
        } else {
            return null
        }
    }

    const getCoordinates = (e) => {
        console.log('Mouse-X', e.nativeEvent.offsetX)
        console.log('Mouse-Y', e.nativeEvent.offsetY)
    }

    const registerLocalStream = async(inputType)=>{
        let stream
        try{
             stream = await getLocalStream(inputType);
            setLocalStream(stream)
    
            return stream
            
        } catch(e) {
            console.log('Error:',e)
        }
    }
 

    return (
        <div id='media'>

            {entryUsers.current.has_control ?
                <div
                id={`localMedia_${current_user.data.id}`}
                className='mediaContainer'
                >
                    <video  
                    onMouseDown={getCoordinates}
                    playsInline 
                    autoPlay
                    id={`video_${current_user.data.id}`}
                    className='master'
                    ref={videoStream}
                    >
                    </video> 
                </div> :
                <div
                id={`localMedia_${current_user.data.id}`}
            >
                    <audio 
                    ref={audioStream} 
                    autoPlay
                    id={`audio_${current_user.data.id}`}
                    ></audio>
                </div>
            }
            
        </div>
    
    
    );
}

export default ArCamera;