import React, { useEffect, useState, useRef } from 'react';
import '../../../Style/Spaces.css';
import { useSelector, useDispatch } from 'react-redux';
import * as types from '../../type'
const RemoteVideo = props => {
    const { user, getImage } = props;
    const videoStream = useRef(null);
    const ref = useRef(null);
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
    }, [webRTCOption.isSound]);

    useEffect(() => {
        if (user.remoteStream) {
            user.remoteStream.map(element => (videoStream.current.srcObject = element.stream));
            updateVideoTrack();
        }
    }, [user, contents]);

    const updateVideoTrack = () => {
        let content = null;
        let isOpen = false;
        if (contents) {
            let remoteContents = contents.filter(element => element.user_id === user.user_id);

            if (remoteContents && remoteContents.length !== 0) {
                content = remoteContents.reduce(function (prev, current) {
                    return prev.last_time_use > current.last_time_use ? prev : current;
                });
            }
        }

        if (
            !content ||
            (content.type !== types.AR_CAM_TOOL && content.type !== types.MODEL_TOOL && content.type !== '3da')
        ) {
            content = {
                activate: false,
            };
        }

        setIsArCAM(content.activate);
        videoStream.current.srcObject.getTracks().forEach(track => {
            if (track.kind == 'video') {
                track.enabled = content.activate;
                isOpen = content.activate;
            }
        });

        if (isOpen) {
            if (videoStream && content.activate && !content.screenShot) {
                setTimeout(() => {
                    getImage(content, videoStream);
                }, 2000);
            }
        }
    };

    return (
        <div id={'video_' + user.user_id} className={isArCAM ? 'Video' : 'VideoNone'} ref={ref}>
            <video playsInline autoPlay ref={videoStream}></video>
        </div>
    );
};
export default RemoteVideo;
