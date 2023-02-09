import React, { useEffect, useRef } from 'react';
import '../../Style/Space.css';
import { useSelector } from 'react-redux';
import * as types from '../../type';

const RemoteVideo = props => {
    const { user, content } = props;
    const videoStream = useRef(null);
    const current_content = useRef(content);
    const ref = useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const webRTCUsers = useSelector(state => state.spaces.webRTCUsers);
    const contentControl = useSelector(state => state.content_control);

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

    const changeZoom = zoom => {
        // const video = videoStream && videoStream.current;
        // video.style.transform = `scale(${zoom * 0.01})`;
    };

    const updateVideoTrack = () => {
        try {
            let content = null;
            let isOpen = false;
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
            if (videoStream.current.srcObject.getTracks())
                videoStream.current.srcObject.getTracks().forEach(track => {
                    if (track.kind == 'video') {
                        let activate = content && content.activate ? content.activate : false;
                        track.enabled = activate;
                        isOpen = activate;

                        let saveRatio;
                        if (content.controls && content.controls.length > 0) {
                            for (let i = 0; i < content.controls.length; i++) {
                                const control =
                                    typeof content.controls[i] === 'string'
                                        ? JSON.parse(content.controls[i])
                                        : content.controls[i];

                                if (control.mode === types.ZOOM_TOOL) {
                                    saveRatio = control.data.ratio;
                                }
                            }
                        }
                        changeZoom(saveRatio * 100);
                    }
                });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const renderVideo = () => {
        if (!contents) return;

        const content = contents.find(
            element =>
                element.user_id === user.user_id &&
                ((element.type === types.MODEL_TOOL && element.activate === true) ||
                    (element.type === types.AR_CAM_TOOL && element.activate === true) ||
                    (element.type === types.SCREEN_SHARE_TOOL && element.activate === true)),
        );
        if (content && content.activate) return 'Video';
        else return 'VideoNone';
    };

    return (
        <div id={'video_' + user.user_id} className={renderVideo()} ref={ref}>
            <video playsInline autoPlay ref={videoStream}></video>
        </div>
    );
};
export default RemoteVideo;
