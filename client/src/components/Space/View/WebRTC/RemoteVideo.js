import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import { useSelector } from 'react-redux';
import { sendDataDataChannel } from '../../webrtcSocket';

const RemoteVideo = props => {
    const { user } = props;
    const videoStream = useRef(null);
    const [isArCAM, setIsArCAM] = useState(false);
    const contents = useSelector(state => state.spaces.space.contents);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const touchRef = useRef(null);

    useEffect(() => {
        if (videoStream.current.srcObject === null) return;

        videoStream.current.srcObject.getTracks().forEach(track => {
            if (track.kind == 'audio') {
                track.enabled = webRTCOption.isSound;
            }
        });
    }, [webRTCOption]);

    useEffect(() => {
        if (user.remoteStream) {
            user.remoteStream.map(element => (videoStream.current.srcObject = element.stream));
            updateVideoTrack();
        }
    }, [user, contents]);

    const updateVideoTrack = () => {
        let content = null;
        if (contents) {
            let remoteContents = contents.filter(element => element.user_id === user.user_id);

            if (remoteContents && remoteContents.length !== 0) {
                content = remoteContents.reduce(function (prev, current) {
                    return prev.last_time_use > current.last_time_use ? prev : current;
                });
            }
        }

        if (!content) {
            content = {
                activate: false,
            };
        }
        setIsArCAM(content.activate);
        videoStream.current.srcObject.getTracks().forEach(track => {
            if (track.kind == 'video') {
                track.enabled = content.activate;
            }
        });
    };

    const getCoordinates = e => {
        let x = e.nativeEvent.offsetX/touchRef.current.offsetWidth;
        let y = e.nativeEvent.offsetY/touchRef.current.offsetHeight;
        sendDataDataChannel(JSON.stringify({
            type: 'mode',
            mode: 'stamp',
            option: JSON.stringify({
              stamp: 'arrowDown'
            })
          }));
        sendDataDataChannel(JSON.stringify({
            type: 'pointing',
            pointing:'Click',
            position:{x:x,y:y}
          }));
    };

    return (
        <div id={'video_' + user.user_id} className={isArCAM ? 'Video' : 'VideoNone'}>
            <video playsInline autoPlay ref={videoStream}></video>
            <div ref={touchRef} id='touchFrame' onMouseDown={getCoordinates}></div>
        </div>
    );
};
export default RemoteVideo;