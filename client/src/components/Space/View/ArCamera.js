import React, { useRef, useState } from 'react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { addCandidate, joinWebrtc, offerRequest, peerConnectionSocket, subscribeConnection } from '../webrtcSocket';

const ArCamera = (props) => {
    const {isVideo, entryUsers} = props
    const { space_id } = useParams();

    const current_user = useSelector(state => state.current_user);
    const videoStream = useRef({})
    const peerConnections = useRef({})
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


      useEffect(()=>{
        subscribeConnection()
        joinWebrtc( space_id, current_user.data.id)
        addCandidate(peerConnections)
        offerRequest(space_id, current_user.data.id, peerConnections)
    },[])

 
useEffect(async()=>{
    if(entryUsers.has_control){
        console.log('master')
        videoStream.current.srcObject = await registerLocalStream('video') 
 
    } else {
        console.log('not a master')
        videoStream.current.srcObject = await registerLocalStream('audio')
   
    }
 },[entryUsers])

useEffect(()=>{
    if(localStream){
        peerConnectionSocket(current_user.data.id ,space_id ,iceServers, peerConnections, localStream)
    }
},[localStream])
 
    const getConnectedDevices = async(type) =>{
        const devices = await navigator.mediaDevices.enumerateDevices();
        console.log(devices,'conneted devices')
        return devices.filter(device => device.kind === type)
    }

    const openCamera =async (cameraId, minWidth, minHeight, maxFrame) => {
        const consttraints = {
            'audio' : false,
            'video' : {
                'deviceId' : cameraId,
                'width' : {'min' : minWidth},
                'height' : {'min' : minHeight},
                'frameRate' : {'min': maxFrame}
            }
        }
        return await navigator.mediaDevices.getUserMedia(consttraints)
    }
    const audioOnly = async () => {
        const consttraints = {
            'audio' : true,
            'video' : false
        }
        return await navigator.mediaDevices.getUserMedia(consttraints)
    }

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

    const registerLocalStream= async(inputType)=>{
        let stream
        try{
            // if(localStream === null){
             stream = await getLocalStream(inputType);
            setLocalStream(stream)
            // localStream = stream
            return stream
            // }
        } catch(e) {
            console.log('Error:',e)
        }
    }
    // const resetVideoStream = () =>{
    //     videoStream.current.srcObject = null
    // }

    // useEffect(async()=> {
    //     if(isVideo){
    //         videoStream.current.srcObject = await registerLocalStream('video') 
    //         // console.log('video', videoStream.current.srcObject, videoStream )
    //     } else if(isVideo === false){ 
    //         videoStream.current.srcObject = await registerLocalStream('audio')
    //         // console.log("audio", audioStream.current.srcObject)
    //         console.log('audio')
    //     }
    // },[isVideo])



 
    return (
        <div
            id={`remoteVideo_${current_user.data.id}`}
            className='videoContainer'
        >
            <video  
            playsInline 
            autoPlay
            id={`vid_${current_user.data.id}`}
            ref={videoStream}
            >
            </video>
        {/* {!isVideo ? <audio ref={audioStream} autoPlay></audio> :
        null
        } */}
        {/* <audio ref={audioStream} autoPlay></audio>  */}
        </div>
    );
}

export default ArCamera;