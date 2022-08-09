import React, { useEffect, useState, useRef } from 'react';
import '../../../Style/Spaces.css';
import { useSelector } from 'react-redux';
import * as types from '../../type';
const RemoteVideo = props => {
    const { user, getImage } = props;
    const videoStream = useRef(null);
    const [zinnoViewStream, setZinnoViewStream] = useState(new MediaStream());
    const ref = useRef(null);
    const [isArCAM, setIsArCAM] = useState(false);
    const contents = useSelector(state => state.spaces.space.contents);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const webRTCUsers = useSelector(state => state.spaces.webRTCUsers);

    useEffect(() => {
        try {
            if (videoStream.current.srcObject === null) return;

            videoStream.current.srcObject.getTracks().forEach(track => {
                if (track.kind == 'audio') {
                    track.enabled = webRTCOption.isSound;
                }
            });
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }, [webRTCOption.isSound]);

    useEffect(() => {
        try {
            let stream = webRTCUsers.find(element => element.user_id === user.user_id).stream;
            if (user.module_name === 'zinnoVIEW_pc' || user.module_name === 'zinnoVIEW_ipad') {
                if (stream.audio) {
                    let tempStream = zinnoViewStream;
                    tempStream.addTrack(stream.audio.getTracks()[0]);
                    setZinnoViewStream(tempStream);
                    videoStream.current.srcObject = zinnoViewStream;
                }
            } else {
                if (stream.audio) {
                    videoStream.current.srcObject = stream.audio;
                }
            }

            videoStream.current.srcObject.getTracks().forEach(track => {
                if (track.kind == 'audio') {
                    track.enabled = webRTCOption.isSound;
                }
            });
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }, [webRTCUsers]);

    useEffect(() => {
        try {
            let stream = webRTCUsers.find(element => element.user_id === user.id).stream;

            if (user.module_name === 'zinnoVIEW_pc' || user.module_name === 'zinnoVIEW_ipad') {
                if (stream.video) {
                    let tempStream = zinnoViewStream;
                    tempStream.addTrack(stream.video.getTracks()[0]);
                    setZinnoViewStream(tempStream);
                    videoStream.current.srcObject = zinnoViewStream;
                    updateVideoTrack();
                }
            } else {
                if (stream.video) {
                    videoStream.current.srcObject = stream.video;
                    updateVideoTrack();
                }
            }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }, [contents]);

    const updateVideoTrack = () => {
        try {
            let content = null;
            let isOpen = false;
            if (contents) {
                let remoteContents = contents.filter(
                    element => element.user_id === user.user_id && element.activate === true,
                );

                if (remoteContents && remoteContents.length !== 0) {
                    content = remoteContents.reduce(function (prev, current) {
                        return prev.last_time_use > current.last_time_use ? prev : current;
                    });
                }
            }

            if (
                !content ||
                (content.type !== types.AR_CAM_TOOL &&
                    content.type !== types.MODEL_TOOL &&
                    content.type !== '3da')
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
                    }, 3000);
                }
            }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    };

    return (
        <div id={'video_' + user.user_id} className={isArCAM ? 'Video' : 'VideoNone'} ref={ref}>
            <video playsInline autoPlay ref={videoStream}></video>
        </div>
    );
};
export default RemoteVideo;
