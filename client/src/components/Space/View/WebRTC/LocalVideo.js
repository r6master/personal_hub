import React, { useEffect, useState, useRef, useCallback } from 'react';
import '../../Style/Space.css';
import { joinWebRTC, peerConnectionSocket, subscribeConnection } from '../../webrtcSocket';
import { useDispatch, useSelector } from 'react-redux';

const LocalVideo = props => {
    const dispatch = useDispatch();
    const { spaceID, currentUser } = props;
    const [isArCAM, setIsArCAM] = useState(false);
    const videoStream = useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const users = useSelector(state => state.spaces.space.users);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);

    useEffect(async () => {
        let localStream = await getLocalStream();
        subscribeConnection(spaceID, currentUser);
        joinWebRTC(spaceID, currentUser);
        peerConnectionSocket(dispatch, currentUser, spaceID, localStream, users);

        return () => {};
    }, []);

    useEffect(() => {
        if (videoStream.current.srcObject === null) return;

        videoStream.current.srcObject.getTracks().forEach(track => {
            if (track.kind == 'audio') {
                track.enabled = webRTCOption.isMic;
            }
        });
    }, [webRTCOption]);

    useEffect(() => {
        if (videoStream.current.srcObject === null) return;

        let content = null;
        if (contents) {
            content = contents.find(element => element.user_id === currentUser);
        }
        if (!content) {
            content = {
                activate: false,
            };
        }
        setIsArCAM(content.activate);
        videoStream.current.srcObject.getTracks().forEach(track => {
            if (track.kind == 'video') {
                track.enabled = isArCAM;
            }
        });
    }, [contents]);

    const getLocalStream = async () => {
        const constraints = {
            audio: true,
            video: true,
        };
        let stream = await navigator.mediaDevices.getUserMedia(constraints);
        videoStream.current.srcObject = stream;
        return stream;
    };

    const getCoordinates = e => {
        console.log('Mouse-X', e.nativeEvent.offsetX);
        console.log('Mouse-Y', e.nativeEvent.offsetY);
    };

    return (
        <div id={'video_' + currentUser} className={isArCAM ? 'Video' : 'VideoNone'}>
            <video onMouseDown={getCoordinates} playsInline autoPlay ref={videoStream}></video>
        </div>
    );
};
export default LocalVideo;
