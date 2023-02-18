import React, { useEffect, useRef, useState } from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import { reconnectWebrtc } from '../../webrtcSocket';

const RemoteVideo = props => {
    const { user } = props;
    const dispatch = useDispatch();
    const videoStream = useRef(null);
    const currentContent = useRef({});
    const ref = useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const webRTCUsers = useSelector(state => state.spaces.webRTCUsers);
    const contentControl = useSelector(state => state.content_control);
    const [isCAM, setIsCAM] = useState(false);
    const space = useSelector(state => state.spaces.space);

    useEffect(() => {
        const content = contents.find(element => element.activate);
        currentContent.current = content;
    }, [contents]);

    useEffect(() => {
        try {
            if (videoStream.current.srcObject === null) return;

            videoStream.current.srcObject.getTracks().forEach(track => {
                if (track.kind == 'audio') {
                    track.enabled = webRTCOption.isSound;
                }
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [webRTCOption.isSound]);

    useEffect(() => {
        try {
            let stream = webRTCUsers.find(element => element.user_id === user.user_id);
            if (!stream) return;
            if (stream.audio) {
                videoStream.current.srcObject = stream.audio;
            }
            if (stream.video) {
                videoStream.current.srcObject = stream.video;
                updateVideoTag();
            }
            if (!videoStream.current.srcObject) return;
            videoStream.current.srcObject.getTracks().forEach(track => {
                if (track.kind == 'audio') {
                    track.enabled = webRTCOption.isSound;
                    updateVideoTag();
                }
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [webRTCUsers]);

    useEffect(() => {
        try {
            updateVideoTag();
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [
        contents,
        ref && ref.current && ref.current.clientWidth,
        ref && ref.current && ref.clientHeight,
    ]);

    // control 동기화 logic
    useEffect(async () => {
        if (!currentContent.current || contentControl.control.content_id !== currentContent.current.id) return;
        if (contentControl.control.mode === types.ZOOM_TOOL) {
            const zoom = (Math.round(contentControl.control.data.ratio * 100) / 100) * 100;
            changeZoom(zoom);
        }
    }, [contentControl]);

    useEffect(async () => {
        if (
            isCAM &&
            videoStream &&
            videoStream.current &&
            videoStream.current.srcObject &&
            videoStream.current.srcObject.getAudioTracks().length > 0 &&
            videoStream.current.srcObject.getVideoTracks().length <= 0
        ) {
            reconnectWebrtc(dispatch, space.id, user.user_id);
        }
    }, [isCAM]);

    const changeZoom = zoom => {
        // const video = videoStream && videoStream.current;
        // video.style.transform = `scale(${zoom * 0.01})`;
    };

    const updateVideoTag = async () => {
        if (contents) {
            if (contents) {
                let remoteContent = contents.find(
                    element =>
                        element.user_id === user.user_id &&
                        ((element.type === types.MODEL_TOOL && element.activate === true) ||
                            (element.type === types.AR_CAM_TOOL && element.activate === true) ||
                            (element.type === types.SCREEN_SHARE_TOOL &&
                                element.activate === true)),
                );

                const video = videoStream && videoStream.current && videoStream.current.srcObject;
                setIsCAM(remoteContent && remoteContent.activate ? true : false);
                if (video) {
                    await video.getTracks().forEach(track => {
                        if (track.kind === 'video') {
                            track.enabled = true;
                        }
                    });
                }
            }
        }
    };

    return (
        <div id={'video_' + user.user_id} className={isCAM ? 'Video' : 'VideoNone'} ref={ref}>
            <video playsInline autoPlay ref={videoStream}></video>
        </div>
    );
};
export default RemoteVideo;
