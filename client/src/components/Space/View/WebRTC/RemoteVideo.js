import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Space.css';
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

            let content = null;
            if (contents) {
                content = contents.find(element => element.user_id === user.user_id);
            } 
            if (!content)
            {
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
        }
    }, [user, contents]);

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