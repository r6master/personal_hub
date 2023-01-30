import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import {
    joinWebRTC,
    peerConnectionSocket,
    subscribeWebRtcSocket,
    changeTrack,
} from '../../webrtcSocket';
import { openScreenShare, openCam } from '../../socket';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import { useScreenshot } from 'use-react-screenshot';

const LocalVideo = props => {
    const dispatch = useDispatch();
    const {
        content,
        spaceID,
        currentUser,
        onNotificationOpen,
        onOpenShareVideoSteam,
        isShareVideoStream,
        isMobile,
    } = props;
    const [isCAM, setIsCAM] = useState(false);
    const videoStream = useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const users = useSelector(state => state.spaces.space.users);
    const space = useSelector(state => state.spaces.space);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const webRTCUsers = useSelector(state => state.spaces.webRTCUsers);
    const [isPlay, setIsPlay] = React.useState(true);
    const contentControl = useSelector(state => state.content_control);
    const [image, takeScreenshot] = useScreenshot();
    const imageTrack = React.useRef(null);
    const getImage = () => takeScreenshot(videoStream.current);

    useEffect(async () => {
        try {
            let localStream = null;
            imageTrack.current = null;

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
            }

            subscribeWebRtcSocket(dispatch, spaceID, currentUser);
            joinWebRTC(spaceID, currentUser);
            peerConnectionSocket(dispatch, currentUser, spaceID, localStream, users);
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log(e.message);
            }
        }
        return () => {};
    }, []);

    React.useEffect(() => {
        changeImageStream();
    }, [image]);

    React.useEffect(async () => {
        if (isShareVideoStream) {
            if (isMobile) {
                const video = videoStream && videoStream.current;
                const track = video.srcObject
                    .getVideoTracks()
                    .find(track => track.kind === 'video');
                const content = contents.find(
                    element =>
                        element.user_id === currentUser && element.type === types.AR_CAM_TOOL,
                );
                if (!content && track) {
                    openCam(spaceID, currentUser, {
                        width: track.getSettings().width,
                        height: track.getSettings().height,
                    });
                }
            } else {
                const track = await shareScreen(isShareVideoStream);
                const content = contents.find(
                    element =>
                        element.user_id === currentUser && element.type === types.SCREEN_SHARE_TOOL,
                );
                if (!content && track) {
                    openScreenShare(spaceID, currentUser, {
                        width: track.getSettings().width,
                        height: track.getSettings().height,
                    });
                }
            }
        }
    }, [isShareVideoStream]);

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
        const video = videoStream && videoStream.current;
        video.style.transform = `scale(1)`;
    }, [contents]);

    React.useEffect(async () => {
        if (!videoStream || !videoStream.current || !videoStream.current.srcObject) return;
        if (!isPlay) {
            stopVideo(videoStream.current);
        } else {
            const videoTrack = videoStream.current.srcObject.getVideoTracks()[0];
            changeTrack(videoTrack);
            const video = videoStream && videoStream.current;
            video.style.transform = `scale(1)`;
        }
    }, [isPlay]);

    const stopVideo = async video => {
        if (video) {
            setTimeout(() => {
                getImage();
            }, 100);
        }
    };

    const changeImageStream = () => {
        const video = videoStream && videoStream.current;
        const canvas = document.createElement('canvas');
        var img = new Image();
        img.onload = async () => {
            drawCanvas(canvas, img);
            const stream = canvas.captureStream(25); // 25 FPS
            const tempImageTrack = stream.getVideoTracks()[0];
            imageTrack.current = tempImageTrack;

            await video.srcObject.getTracks().forEach(track => {
                if (track.kind === 'video') {
                    track.stop();
                    //video.srcObject.removeTrack(track);
                }
            });

            video.srcObject.addTrack(tempImageTrack);
            changeTrack(tempImageTrack);
        };
        img.src = image;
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

    function drawCanvas(canvas, img) {
        const video = videoStream && videoStream.current;
        let ratio = getRatio(
            content.option.width,
            content.option.height,
            video.clientWidth,
            video.clientHeight,
        );
        canvas.width = video.clientWidth;
        canvas.height = video.clientHeight;
        let x = (canvas.width - content.option.width * ratio) / 2;
        let y = (canvas.height - content.option.height * ratio) / 2;
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
        canvas
            .getContext('2d')
            .drawImage(
                img,
                0,
                0,
                img.width,
                img.height,
                x,
                y,
                content.option.width * ratio,
                content.option.height * ratio,
            );
    }

    // control 동기화 logic
    React.useEffect(async () => {
        if (!content || contentControl.control.content_id !== content.id) return;
        if (contentControl.control.mode === types.ZOOM_TOOL) {
            const zoom = (Math.round(contentControl.control.data.ratio * 100) / 100) * 100;

            const video = videoStream && videoStream.current;
            video.style.transform = `scale(${zoom * 0.01})`;
        }

        if (
            contentControl.control.mode === types.PLAY_TOOL ||
            contentControl.control.mode === types.ACK_PLAY
        ) {
            setIsPlay(contentControl.control.data.isPlay);
        }
    }, [contentControl]);

    const init2DMode = () => {
        if (content && content.controls) {
            let control_play =
                content.controls !== null
                    ? content.controls
                          .map(element => {
                              if (typeof element === 'object') return element;
                              return JSON.parse(element);
                          })
                          .find(element => {
                              if (element && element.mode === types.PLAY_TOOL) return element;
                          })
                    : [];
            const result = control_play && control_play.data ? control_play.data.isPlay : true;
            setIsPlay(() => {
                return result;
            });
        } else {
            setIsPlay(() => {
                return true;
            });
        }
    };

    const updateVideoTrack = async () => {
        let content = null;
        if (contents) {
            const localCamContent = contents.filter(
                element =>
                    (element.user_id === currentUser && element.type === types.SCREEN_SHARE_TOOL) ||
                    (element.user_id === currentUser && element.type === types.AR_CAM_TOOL),
            );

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
        const video = videoStream && videoStream.current;
        if (content.activate) {
            onOpenShareVideoSteam(true);
            if (isMobile) {
                await video.srcObject.getTracks().forEach(async track => {
                    if (track.kind === 'video') {
                        track.enabled = true;
                        if (image) changeImageStream();
                    }
                });
                init2DMode();
            }
        } else {
            onOpenShareVideoSteam(false);
            const video = videoStream && videoStream.current;
            if (video) {
                await video.srcObject.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        if (!isMobile) {
                            track.stop();
                        }
                        track.enabled = false;
                    }
                });
            }
        }
    };

    const openCamera = async (cameraId, minWidth, minHeight, maxFrame) => {
        let constraints = {};
        if (isMobile) {
            constraints = {
                audio: true,
                video: {
                    deviceId: cameraId,
                    facingMode: 'environment',
                },
            };
        } else {
            constraints = {
                audio: true,
                video: {
                    deviceId: cameraId,
                },
            };
        }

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
            onOpenShareVideoSteam(false);
            await video.srcObject.getTracks().forEach(track => {
                if (track.kind === 'video') {
                    video.srcObject.removeTrack(track);
                }
            });
            onNotificationOpen('screen share fail', 'error');
        }
    };

    return (
        <div id={'video_' + currentUser} className={isCAM ? 'Video' : 'VideoNone'}>
            <video playsInline autoPlay muted ref={videoStream}></video>
        </div>
    );
};
export default LocalVideo;
