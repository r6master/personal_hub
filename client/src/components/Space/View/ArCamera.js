import React, { useRef, useState } from 'react';
import { useEffect } from 'react';

const ArCamera = (props) => {
    const {targetId} = props
    const videoStream = useRef(null)
    const [localStream, setLocalStream] = useState(null)


    const getConnectedDevices = async(type) =>{
        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.filter(device => device.kind === type)
    }

    const openCamera =async (cameraId, minWidth, minHeight, maxFrame) => {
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

    const getLocalStream = async() => {
        const cameras = await getConnectedDevices('videoinput')
        if(cameras && cameras.length > 0) {
            const stream = await openCamera(cameras[0].deviceId)
           return stream;
        } else {
            return null
        }
    }

    const registerLocalStream=async()=>{
        let stream
        try{
            if(localStream === null){
             stream = await getLocalStream();
            setLocalStream(stream)
            }
        } catch(e) {
            console.log('Error:',e)
        }
    }

    // useEffect(()=>{
    //     console.log(navigator.MediaStream.getTracks(),'mediastream')
    // },[navigator])

    useEffect(()=> {
           registerLocalStream() 
        videoStream.current.srcObject = localStream
    },[localStream])

    return (
        <div
            id={`remoteVideo_${targetId}`}
            className='videoContainer'
        >
            <video  
            playsInline 
            autoPlay
            id={`vid_${targetId}`}
            ref={videoStream}
            >
            </video>
        </div>
    );
}

export default ArCamera;