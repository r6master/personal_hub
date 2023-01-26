import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import {
    joinWebRTC,
    peerConnectionSocket,
    subscribeWebRtcSocket,
    changeTrack,
} from '../../webrtcSocket';
import { openScreenShare } from '../../socket';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';

const LocalVideo = props => {
    const dispatch = useDispatch();
    const { spaceID, currentUser, onNotificationOpen, onScreenShare, isScreenShare } = props;
    const [isCAM, setIsCAM] = useState(false);
    const videoStream = useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const users = useSelector(state => state.spaces.space.users);
    const space = useSelector(state => state.spaces.space);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const [mediaStream, setMediaStream] = React.useState(null);
    useEffect(async () => {
        try {
            let localStream = null;
            let availableCAM = false;

            if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
                onNotificationOpen('Cam not found.', 'error');
            } else {
                // 카메라와 마이크 리스트
                navigator.mediaDevices
                    .enumerateDevices()
                    .then(function (devices) {
                        devices.forEach(function (device) {});
                    })
                    .catch(function (err) {
                        onNotificationOpen(err.name + ': ' + err.message, 'error');
                    });

                localStream = await getLocalStream();
                setMediaStream(localStream);
                availableCAM = true;
            }

            subscribeWebRtcSocket(dispatch, spaceID, currentUser);
            joinWebRTC(spaceID, currentUser, availableCAM);
            peerConnectionSocket(dispatch, currentUser, spaceID, localStream, users);
            videoStream.current.srcObject.getTracks().forEach(track => {
                if (track.kind === 'video') {
                    track.enabled = false;
                }
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log(e.message);
            }
        }
        return () => {};
    }, []);

    React.useEffect(() => {
        return () => {
            if (mediaStream) {
                mediaStream.getTracks().forEach(track => {
                    track.stop();
                });
            }
        };
    }, [mediaStream]);

    React.useEffect(async () => {
        if (isScreenShare) {
            const track = await shareScreen(isScreenShare);
            const content = contents.find(element => element.user_id === currentUser);
            if (!content && track) {
                openScreenShare(spaceID, currentUser, {
                    width: track.getSettings().width,
                    height: track.getSettings().height,
                });
            }
        }
    }, [isScreenShare]);

    React.useEffect(() => {
        try {
            if (space.isSpaceSocket && !space.isWebRTCSocket) {
                subscribeWebRtcSocket(dispatch, spaceID, currentUser);
                joinWebRTC(spaceID, currentUser);
            }
        } catch (e) {}
    }, [space.isWebRTCSocket]);

    useEffect(() => {
        if (videoStream.current.srcObject === null) return;

        videoStream.current.srcObject.getTracks().forEach(track => {
            if (track.kind === 'audio') {
                track.enabled = webRTCOption.isMic;
            }
        });
    }, [webRTCOption]);

    useEffect(() => {
        if (videoStream.current.srcObject === null) return;
        updateVideoTrack();
    }, [contents]);

    const updateVideoTrack = async () => {
        let content = null;
        if (contents) {
            const localCamContent = contents.filter(element => element.user_id === currentUser && element.type === types.SCREEN_SHARE_TOOL);

            if (localCamContent && localCamContent.length !== 0) {
                content = localCamContent.reduce(function (prev, current) {
                    return prev.last_time_use > current.last_time_use ? prev : current;
                });
            }
        }
        if (
            !content ||
            (content.type !== types.SCREEN_SHARE_TOOL &&
                content.type !== types.MODEL_TOOL &&
                content.type !== types.AR_CAM_TOOL)
        ) {
            content = {
                activate: false,
            };
        }
        setIsCAM(content.activate);
        if (content.activate) {
            onScreenShare(true);
        } else {
            onScreenShare(false);
            const video = videoStream && videoStream.current;
            if (video) {
                await video.srcObject.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        track.stop();
                        video.srcObject.removeTrack(track);
                    }
                });
            }
        }
    };

    const openCamera = async (cameraId, minWidth, minHeight, maxFrame) => {
        const constraints = {
            audio: true,
            video: {
                deviceId: cameraId,
            },
        };
        let stream = await navigator.mediaDevices.getUserMedia(constraints);
        videoStream.current.srcObject = stream;
        return stream;
    };
    const getConnectedDevices = async type => {
        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.filter(device => device.kind === type);
    };

    const getLocalStream = async inputType => {
        const cameras = await getConnectedDevices('videoinput');
        if (cameras && cameras.length > 0) {
            const stream = await openCamera(cameras[0].deviceId);
            return stream;
        } else {
            return null;
        }
    };

    const openScreen = async () => {
        try {
            return await navigator.mediaDevices.getDisplayMedia({ video: true });
        } catch (e) {
            console.log('(ERROR)' + e.message);
        }
    };

    const shareScreen = async isOpenScreen => {
        const video = videoStream && videoStream.current;
        let stream;

        if (isOpenScreen) {
            stream = await openScreen();
        }

        if (stream && video) {
            let videoTrack = stream.getVideoTracks()[0];

            await video.srcObject.getTracks().forEach(track => {
                if (track.kind === 'video') {
                    video.srcObject.removeTrack(track);
                }
            });

            video.srcObject.addTrack(videoTrack);
            changeTrack(videoTrack);
            return videoTrack;
        } else {
            onScreenShare(false);
            await video.srcObject.getTracks().forEach(track => {
                if (track.kind === 'video') {
                    video.srcObject.removeTrack(track);
                }
            });
            onNotificationOpen('screen share fail', 'error');
        }
    };

    return (
        <div
            id={'video_' + currentUser}
            className={isCAM ? 'Video' : 'VideoNone'}
            // TODO: 추후 ios 브라우저에서 cam open기능 확정되면 적용예정
            // onClick={async() => {if(videoStream && videoStream.current){
            //     await videoStream.current.srcObject.getTracks().forEach(track => {
            //         if (track.kind === 'video') {
            //             videoStream.current.pause();
            //             track.stop();
            //         }
            //     });
            // }}}
        >
            <video playsInline autoPlay muted ref={videoStream}></video>
        </div>
    );
};
export default LocalVideo;
