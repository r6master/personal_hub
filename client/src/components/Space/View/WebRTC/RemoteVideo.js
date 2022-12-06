import React, { useEffect, useRef } from 'react';
import '../../Style/Space.css';
import { useSelector, useDispatch } from 'react-redux';
import * as types from '../../type';
import { updateSpaceContent } from '../../../../actions';

const RemoteVideo = props => {
    const dispatch = useDispatch();
    const { user, content } = props;
    const videoStream = useRef(null);
    const current_content = useRef(content);
    const ref = useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const webRTCUsers = useSelector(state => state.spaces.webRTCUsers);

    const handleResize = () => {
        if (!content || (content.type !== types.MODEL_TOOL && content.type !== types.AR_CAM_TOOL) || content.user_id !== user.user_id)
            return;

        const ratio = getRatio(
            current_content.current.option.width,
            current_content.current.option.height,
            document.getElementById('video_' + user.user_id) &&
                document.getElementById('video_' + user.user_id).clientWidth,
            document.getElementById('video_' + user.user_id) &&
                document.getElementById('video_' + user.user_id).clientHeight,
        );
        dispatch(
            updateSpaceContent({
                ...current_content.current,
                width: current_content.current.option.width * ratio,
                height: current_content.current.option.height * ratio,
            }),
        );
    };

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
            window.addEventListener('resize', handleResize);
            updateVideoTrack();
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [
        content && content.activate,
        ref && ref.current && ref.current.clientWidth,
        ref && ref.current && ref.clientHeight,
    ]);

    const updateVideoTrack = () => {
        try {
            let content = null;
            let isOpen = false;
            if (contents) {
                let remoteContents = contents.filter(
                    element =>
                        element.user_id === user.user_id &&
                        ((element.type === types.MODEL_TOOL && element.activate === true) ||
                            (element.type === types.AR_CAM_TOOL && element.activate === true)),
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
                        if (activate) {
                            const ratio = getRatio(
                                content.option.width,
                                content.option.height,
                                ref.current.clientWidth,
                                ref.current.clientHeight,
                            );

                            dispatch(
                                updateSpaceContent({
                                    ...content,
                                    width: content.option.width * ratio,
                                    height: content.option.height * ratio,
                                }),
                            );
                        }
                    }
                });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const getRatio = (width, height, viewWidth, viewHeight) => {
        let ratio = 1;

        let widthRatio = viewWidth / width;
        if (height * ratio > viewHeight) {
            widthRatio = viewHeight / height;
        }

        let heightRatio = viewHeight / height;
        if (width * ratio > viewWidth) {
            heightRatio = viewWidth / width;
        }

        ratio = widthRatio < heightRatio ? widthRatio : heightRatio;

        return ratio;
    };

    const renderVideo = () => {
        if (!contents) return;

        const content = contents.find(
            element =>
                element.user_id === user.user_id &&
                ((element.type === types.MODEL_TOOL && element.activate === true) ||
                    (element.type === types.AR_CAM_TOOL && element.activate === true)),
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
