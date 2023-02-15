import React, { useEffect, useRef, useState } from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import { reconnectWebrtc } from '../../webrtcSocket';

const RemoteVideo = props => {
    const { user, content } = props;
    const dispatch = useDispatch();
    const videoStream = useRef(null);
    const current_content = useRef(content);
    const ref = useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const webRTCUsers = useSelector(state => state.spaces.webRTCUsers);
    const contentControl = useSelector(state => state.content_control);
    const [isCAM, setIsCAM] = useState(false);
    const space = useSelector(state => state.spaces.space);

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
                updateVideoTrack();
            }
            if (!videoStream.current.srcObject) return;
            videoStream.current.srcObject.getTracks().forEach(track => {
                if (track.kind == 'audio') {
                    track.enabled = webRTCOption.isSound;
                    updateVideoTrack();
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
            current_content.current = content;
            updateVideoTrack();
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [
        content && content.activate,
        ref && ref.current && ref.current.clientWidth,
        ref && ref.current && ref.clientHeight,
    ]);

    // control 동기화 logic
    useEffect(async () => {
        if (!content || contentControl.control.content_id !== content.id) return;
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

    const updateVideoTrack = () => {
        try {
            let content = null;
            if (contents) {
                let remoteContents = contents.filter(
                    element =>
                        element.user_id === user.user_id &&
                        ((element.type === types.MODEL_TOOL && element.activate === true) ||
                            (element.type === types.AR_CAM_TOOL && element.activate === true) ||
                            (element.type === types.SCREEN_SHARE_TOOL &&
                                element.activate === true)),
                );

                if (remoteContents && remoteContents.length !== 0) {
                    content = remoteContents.reduce(function (prev, current) {
                        return prev.last_time_use > current.last_time_use ? prev : current;
                    });
                }
            }
            if (videoStream.current.srcObject.getTracks()) {
                let activate = content && content.activate ? content.activate : false;
                setIsCAM(activate);
                videoStream.current.srcObject.getTracks().forEach(track => {
                    if (track.kind == 'video') {
                        track.enabled = activate;
                        let saveRatio;
                        if (content.controls && content.controls.length > 0) {
                            for (let i = 0; i < content.controls.length; i++) {
                                const control = content.controls[i];

                                if (control.mode === types.ZOOM_TOOL) {
                                    saveRatio = control.data.ratio;
                                }
                            }
                        }
                        changeZoom(saveRatio * 100);
                    }
                });
            }
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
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
