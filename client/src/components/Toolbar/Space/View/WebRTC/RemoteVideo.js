import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import { useSelector } from 'react-redux';

const RemoteVideo = props => {
    const { user } = props;
    const videoStream = useRef(null);
    const [isArCAM, setIsArCAM] = useState(false);
    const contents = useSelector(state => state.spaces.space.contents);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);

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
        console.log('Mouse-X', e.nativeEvent.offsetX);
        console.log('Mouse-Y', e.nativeEvent.offsetY);
    };

    return (
        <div id={'video_' + user.user_id} className={isArCAM ? 'Video' : 'VideoNone'}>
            <video onMouseDown={getCoordinates} playsInline autoPlay ref={videoStream}></video>
        </div>
    );
};
export default RemoteVideo;