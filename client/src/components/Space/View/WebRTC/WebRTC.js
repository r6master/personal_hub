import React, { useRef, useState } from 'react';
import { useEffect } from 'react';
import { joinWebrtc, peerConnectionSocket, subscribeConnection } from '../../webrtcSocket';
import '../../Style/WebRTC.css';
import { useDispatch } from 'react-redux';
import Video from './RemoteVideo';
import styles from '../../Style/Space.module.css';

const WebRTC = props => {
    const dispatch = useDispatch();
    const { entryUsers, space_id, isMute, isArCAM, currentUserID, streams } = props;
    const videoStream = useRef({});
    const dataChannels = useRef({});
    const peerConnections = useRef({});
    const [isLocalControl, setIsLocalControl] = useState(false);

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

    // check if entry user is the master
    useEffect(() => {
        if (entryUsers.find(element => element.user_id === currentUserID))
            setIsLocalControl(
                entryUsers.find(element => element.user_id === currentUserID).has_control,
            );
    }, [entryUsers]);

    useEffect(async () => {
        let stream = (videoStream.current.srcObject = await registerLocalStream('video'));
        let has_control = entryUsers.filter(element => element.has_control === true).length > 0 ? false : true
        subscribeConnection(
            space_id,
            currentUserID,
            peerConnections,
            dataChannels,
            disconnectWebrtc,
        );

        joinWebrtc(space_id, currentUserID);

        peerConnectionSocket(
            dispatch,
            currentUserID,
            space_id,
            iceServers,
            peerConnections,
            stream,
            streams,
            isLocalControl
        );

        // returned function will be called on component unmount
        return () => {
            disconnectWebrtc(null, currentUserID, peerConnections, dataChannels);
        };
    }, []);

    const disconnectWebrtc = (userID, currentUser, peerConnections, dataChannels) => {
        //check who left the room
        if (userID === currentUser || (currentUser && !userID)) {
            let pcIDs = Object.keys(peerConnections.current);
            for (let i = 0; i < pcIDs.length; i++) {
                peerConnections.current[pcIDs[i]].close();
                peerConnections.current[pcIDs[i]] = null;
            }
            peerConnections.current = {};

            // detele all data channels because user(self) left the page
            let dcIDs = Object.keys(dataChannels.current);
            for (let i = 0; i < dcIDs.length; i++) {
                dataChannels.current[dcIDs[i]].close();
                dataChannels.current[dcIDs[i]] = null;
            }
            dataChannels.current = {};
        } else {
            // peer connection
            if (peerConnections.current[userID]) {
                peerConnections.current[userID].close();
                peerConnections.current[userID] = null;
                delete peerConnections.current[userID];
            }
        }
    };

    const openCamera = async (cameraId, minWidth, minHeight, maxFrame) => {
        const consttraints = {
            audio: true,
            video: {
                deviceId: cameraId,
                width: { min: minWidth },
                height: { min: minHeight },
                frameRate: { min: maxFrame },
            },
        };
        return await navigator.mediaDevices.getUserMedia(consttraints);
    };

    const getConnectedDevices = async type => {
        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.filter(device => device.kind === type);
    };

    const getLocalStream = async inputType => {
        const cameras = await getConnectedDevices('videoinput');
        if (cameras && cameras.length > 0) {
            const stream = await openCamera(cameras[0].deviceId);
            return stream;
        } else {
            return null;
        }
    };

    const getCoordinates = e => {
        console.log('Mouse-X', e.nativeEvent.offsetX);
        console.log('Mouse-Y', e.nativeEvent.offsetY);
    };

    const registerLocalStream = async inputType => {
        let stream;
        try {
            stream = await getLocalStream(inputType);
            return stream;
        } catch (e) {
            console.log('Error:', e);
        }
    };

    return (
        <div id="media">
            <div
                id={`localMedia_${currentUserID}`}
                className={isArCAM && isLocalControl ? 'mediaContainer' : styles.VideoHide}
            >
                <video
                    onMouseDown={getCoordinates}
                    playsInline
                    autoPlay
                    id={`video_${currentUserID}`}
                    ref={videoStream}
                    muted={isMute}
                ></video>
            </div>

            {entryUsers.map(element => {
                if (element.user_id !== currentUserID) {
                    const stream = streams.find(item=>item.user_id === element.user_id)
                    if(stream !== undefined)
                    return (
                        <Video
                            targetID={element.user_id}
                            muted={false}
                            stream={stream.remoteStream}
                            styles={
                                isArCAM && element.has_control ? 'mediaContainer' : styles.VideoHide
                            }
                        />
                    );
                }
            })}
        </div>
    );
};

export default WebRTC;
