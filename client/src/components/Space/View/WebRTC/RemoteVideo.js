import React, { useEffect, useRef, useState } from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import { reconnectWebrtc } from '../../webrtcSocket';

const RemoteVideo = props => {
    const { spaceID, userID, userStatus, content } = props;
    const dispatch = useDispatch();
    const videoStream = useRef(null);
    const ref = useRef(null);
    const [isCAM, setIsCAM] = useState(false);

    useEffect(() => {
        videoStream.current.srcObject = new MediaStream();
    }, [videoStream && videoStream.current]);

    useEffect(() => {
        try {
            if (videoStream.current.srcObject === null) return;

            videoStream.current.srcObject.getTracks().forEach(track => {
                if (track.kind == 'audio') {
                    track.enabled = !userStatus.mute;
                }
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [userStatus && userStatus.mute]);

    useEffect(() => {
        try {
            if (!userStatus) return;
            let video = videoStream && videoStream.current && videoStream.current.srcObject;

            if (userStatus.audioTrack) {
                video.addTrack(userStatus.audioTrack);
            }
            if (userStatus.videoTrack) {
                video.addTrack(userStatus.videoTrack);
                updateVideoTag();
            }
            if (!video) return;
            video.getTracks().forEach(track => {
                if (track.kind == 'audio') {
                    track.enabled = !userStatus.mute;
                    updateVideoTag();
                }
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [userStatus]);

    useEffect(() => {
        try {
            updateVideoTag();
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [
        content,
        content && content.isActivated,
        ref && ref.current && ref.current.clientWidth,
        ref && ref.current && ref.clientHeight,
    ]);

    useEffect(async () => {
        if (
            isCAM &&
            videoStream &&
            videoStream.current &&
            videoStream.current.srcObject &&
            videoStream.current.srcObject.getAudioTracks().length > 0 &&
            videoStream.current.srcObject.getVideoTracks().length <= 0
        ) {
            reconnectWebrtc(dispatch, spaceID, userID);
        }
    }, [isCAM]);

    const updateVideoTag = async () => {
        if (content) {
            const video = videoStream && videoStream.current && videoStream.current.srcObject;
            if (
                content.openBy.id === userID &&
                ((content.info.type === types.MODEL_TOOL && content.isActivated === true) ||
                    (content.info.type === types.AR_CAM_TOOL && content.isActivated === true) ||
                    (content.info.type === types.SCREEN_SHARE_TOOL && content.isActivated === true))
            ) {
                setIsCAM(content.isActivated);
            } else {
                setIsCAM(false);
            }

            if (video) {
                await video.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        track.enabled = true;
                        if (track.readyState === 'ended') video.removeTrack(track);
                    }
                });
            }
        } else {
            setIsCAM(false);
        }
    };

    return (
        <div id={'video_' + userID} className={isCAM ? 'Video' : 'VideoNone'} ref={ref}>
            <video playsInline autoPlay ref={videoStream}></video>
        </div>
    );
};
export default RemoteVideo;
