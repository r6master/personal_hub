import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import { joinWebRTC, peerConnectionSocket, subscribeWebRtcSocket } from '../../webrtcSocket';
import { useDispatch, useSelector } from 'react-redux';

const LocalVideo = props => {
    const dispatch = useDispatch();
    const { spaceID, currentUser, handleNotificationOpen } = props;
    const [isArCAM, setIsArCAM] = useState(false);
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
                handleNotificationOpen('Cam을 찾을 수 없습니다.', 'error');
            } else {
                // 카메라와 마이크 리스트
                navigator.mediaDevices
                    .enumerateDevices()
                    .then(function (devices) {
                        devices.forEach(function (device) {});
                    })
                    .catch(function (err) {
                        handleNotificationOpen(err.name + ': ' + err.message, 'error');
                    });

                localStream = await getLocalStream();
                setMediaStream(localStream);
                availableCAM = true;
            }

            subscribeWebRtcSocket(dispatch, spaceID, currentUser);
            joinWebRTC(spaceID, currentUser, availableCAM);
            peerConnectionSocket(dispatch, currentUser, spaceID, localStream, users);
            updateVideoTrack();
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

    const updateVideoTrack = () => {
        let content = null;
        if (contents) {
            let myContents = contents.filter(element => element.user_id === currentUser);

            if (myContents && myContents.length !== 0) {
                content = myContents.reduce(function (prev, current) {
                    return prev.last_time_use > current.last_time_use ? prev : current;
                });
            }
        }
        if (
            !content ||
            (content.type !== 'camera' && content.type !== 'model' && content.type !== '3da')
        ) {
            content = {
                activate: false,
            };
        }
        setIsArCAM(content.activate);
        videoStream.current.srcObject.getTracks().forEach(track => {
            if (track.kind === 'video') {
                track.enabled = content.activate;
            }
        });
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

    const shareScreen = async () => {
        const video = videoStream && videoStream.current;
        let stream;

        if (isScreenshare) {
            const cameras = await getConnectedDevices('videoinput');
            stream = await openCamera(cameras[0].deviceId);
        } else {
            stream = await openScreen();
        }

        if (stream && video) {
            isScreenshare = !isScreenshare;

            let videoTrack = stream.getVideoTracks()[1];

            let pcs = Object.keys(props.peerConnections.current);
            //request to update peer's video track
            pcs.forEach(id => {
                let pc = props.peerConnections.current[id];
                var sender = pc.getSenders().find(function (s) {
                    return s.track.kind === videoTrack.kind;
                });
                console.log('found sender:', sender);
                sender.replaceTrack(videoTrack);
            });

            //update my video track
            video.srcObject = stream;
        }
    };

    return (
        <div id={'video_' + currentUser} className={isArCAM ? 'Video' : 'VideoNone'}>
            <video playsInline autoPlay muted ref={videoStream}></video>
        </div>
    );
};
export default LocalVideo;
