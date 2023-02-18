import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import {
    joinWebRTC,
    peerConnectionSocket,
    subscribeWebRtcSocket,
    changeTrack,
} from '../../webrtcSocket';
import { openScreenShare, openCam, updateControl, closeContent, clearMarkups } from '../../socket';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import { useScreenshot } from 'use-react-screenshot';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { v4 as uuid_v4 } from 'uuid';
import { isMobile } from 'react-device-detect';
import { ActionCreators } from 'redux-undo';

const LocalVideo = props => {
    const dispatch = useDispatch();
    const {
        spaceID,
        currentUser,
        onNotificationOpen,
        onOpenShareVideoSteam,
        isShareVideoStream,
        isComponentReset,
    } = props;
    const [isCAM, setIsCAM] = useState(false);
    const videoStream = useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const users = useSelector(state => state.spaces.space.users);
    const space = useSelector(state => state.spaces.space);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const webRTCUsers = useSelector(state => state.spaces.webRTCUsers);
    const [isPlay, setIsPlay] = React.useState(null);
    const contentControl = useSelector(state => state.content_control);
    const [image, takeScreenShot] = useScreenshot({
        type: 'image/jpeg',
        quality: 0.75,
    });
    const [camTrack, setCamTrack] = React.useState(null);
    const [originSize, setOriginSize] = React.useState(null);
    const [imageTrack, setImageTrack] = React.useState(null);
    const getImage = () => takeScreenShot(videoStream.current);
    const currentContent = useRef({});

    useEffect(async () => {
        try {
            let localStream = null;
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

                const video = videoStream && videoStream.current;
                localStream = await getLocalStream();
                setCamTrack(null);

                await video.srcObject.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        let width = track.getSettings().width;
                        let height = track.getSettings().height;

                        if (height > width) {
                            let tempHeight = width;
                            width = height;
                            height = tempHeight;
                        }

                        if (isMobile) {
                            track.enabled = true;
                            setCamTrack(track);
                            setOriginSize({
                                width: width,
                                height: height,
                            });
                        } else {
                            track.stop();
                            setOriginSize({
                                width: width,
                                height: height,
                            });
                        }
                    }
                });
            }
            const video = videoStream && videoStream.current;
            subscribeWebRtcSocket(dispatch, spaceID, currentUser);
            joinWebRTC(spaceID, currentUser);
            peerConnectionSocket(dispatch, currentUser, spaceID, video.srcObject, users);
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log(e.message);
            }
        }
        return async () => {
            const video = videoStream && videoStream.current;
            await video.srcObject.getTracks().forEach(track => {
                if (track.kind === 'video') {
                    track.stop();
                }
            });
        };
    }, []);

    useEffect(async () => {
        const videoSrcObject = videoStream && videoStream.current && videoStream.current.srcObject;
        if (isComponentReset && videoSrcObject) {
            await videoSrcObject.getTracks().forEach(track => {
                if (track.kind === 'video') {
                    track.stop();
                }
            });
        }
    }, [isComponentReset]);

    React.useEffect(async () => {
        if (!image) return;
        // sendScreenShotSocket(image);
        let now = new Date();
        console.log(`${now.toLocaleString() + '.' + now.getMilliseconds()} - [6]. 이미지 생성종료`);
        now = new Date();
        console.log(
            `${now.toLocaleString() + '.' + now.getMilliseconds()} - [7]. 이미지 upload api 호출`,
        );
        const request = await axios.post(
            '/api/cam_image_upload',
            {
                id: uuid_v4(),
                file: image,
            },
            await checkTokenExpire(),
        );
        const { is_success, result } = request.data;
        if (is_success) {
            now = new Date();
            console.log(
                `${now.toLocaleString() + '.' + now.getMilliseconds()} - [8]. 이미지 url 리턴`,
            );
            let control_data = {
                content_id: currentContent.current.id,
                mode: types.PLAY_TOOL,
                data: {
                    isPlay: false,
                    url: result,
                },
            };
            now = new Date();
            console.log(
                `${now.toLocaleString() + '.' + now.getMilliseconds()} - [9]. 이미지 url broadcast`,
            );
            updateControl(types.PLAY_TOOL, control_data);
        }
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
                        (element.user_id === currentUser && element.type === types.AR_CAM_TOOL) ||
                        (element.user_id === currentUser &&
                            element.type === types.SCREEN_SHARE_TOOL),
                );
                if (!content && track) {
                    openCam(spaceID, currentUser, {
                        width: originSize.width,
                        height: originSize.height,
                    });
                }
            } else {
                await shareScreen(true);
            }
        }
    }, [isShareVideoStream]);

    React.useEffect(() => {
        try {
            console.log('isWebRTCSocket: ' + space.isWebRTCSocket);
            if (space.isSpaceSocket && space.isWebRTCSocket === false) {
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
        updateVideoTag();
    }, [contents]);

    useEffect(() => {
        if (!currentContent.current || videoStream.current.srcObject === null) return;
        updateVideoTrack();
        changeZoom(100);
    }, [currentContent.current && currentContent.current.activate]);

    React.useEffect(async () => {
        const now = new Date();
        console.log(
            `${now.toLocaleString() + '.' + now.getMilliseconds()} - [4-1]. isPlay:` + isPlay,
        );
        if (!isPlay) {
            stopVideo();
        } else {
            clearMarkups(types.MARKUP_REMOVE_ALL, {
                content_id: currentContent.current.id,
                id: null,
                mode: types.CLEAN_TOOL,
                attribute: null,
                data: null,
            });
        }
    }, [isPlay]);

    const changeImageTrack = async isPlay => {
        if (
            !videoStream ||
            !videoStream.current ||
            !videoStream.current.srcObject ||
            currentContent.current.user_id !== currentUser
        )
            return;
        const video = videoStream && videoStream.current;

        if (!isPlay) {
            if (imageTrack) {
                await video.srcObject.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        track.stop();
                    }
                });
                video.srcObject.addTrack(imageTrack);
                changeTrack(imageTrack);
            } else {
                stopVideo(videoStream.current);
            }
        } else {
            await video.srcObject.getTracks().forEach(track => {
                if (
                    track.kind === 'video' &&
                    track.constructor.name !== 'BrowserCaptureMediaStreamTrack' &&
                    track.constructor.name !== 'MediaStreamTrack'
                ) {
                    video.srcObject.removeTrack(track);
                }
            });
            video.srcObject.addTrack(camTrack);
            changeTrack(camTrack);
            setImageTrack(null);
            video.style.transform = `scale(1)`;
        }
    };

    useEffect(async () => {
        const video = videoStream && videoStream.current;
        if (video.srcObject)
            await video.srcObject.getTracks().forEach(track => {
                if (track.kind === 'video' && track.readyState === 'live') {
                    track.enabled = true;
                    changeTrack(track);
                }
            });
    }, [webRTCUsers]);

    const stopVideo = async video => {
        const now = new Date();
        console.log(`${now.toLocaleString() + '.' + now.getMilliseconds()} - [5]. 이미지 생성시작`);
        getImage();
    };

    const changeImageStream = () => {
        const video = videoStream && videoStream.current;
        const canvas = document.createElement('canvas');
        let img = new Image();
        img.onload = async () => {
            drawCanvas(canvas, img);
            const stream = canvas.captureStream(25); // 25 FPS
            stream.getVideoTracks()[0].requestFrame();
            const tempImageTrack = stream.getVideoTracks()[0];
            setImageTrack(tempImageTrack.clone());

            await video.srcObject.getTracks().forEach(track => {
                if (track.kind === 'video') {
                    setCamTrack(track.clone());
                    if (track.constructor.name === 'BrowserCaptureMediaStreamTrack') {
                        video.srcObject.removeTrack(track);
                    }
                    if (track.constructor.name === 'MediaStreamTrack') {
                        track.stop();
                    }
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

    let intervalID = null;
    function drawCanvas(canvas, img) {
        const video = videoStream && videoStream.current;
        let ratio = getRatio(
            currentContent.current.option.width,
            currentContent.current.option.height,
            video.clientWidth,
            video.clientHeight,
        );
        canvas.width = currentContent.current.option.width * ratio;
        canvas.height = currentContent.current.option.height * ratio;
        let x = (canvas.width - currentContent.current.option.width * ratio) / 2;
        let y = (canvas.height - currentContent.current.option.height * ratio) / 2;

        intervalID = setInterval(() => {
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
                    currentContent.current.option.width * ratio,
                    currentContent.current.option.height * ratio,
                );
        }, 100);
    }

    function stopCanvas() {
        clearInterval(intervalID);
    }

    // control 동기화 logic
    React.useEffect(async () => {
        if (
            !currentContent.current ||
            contentControl.control.content_id !== currentContent.current.id ||
            currentContent.current.user_id !== currentUser
        )
            return;
        console.log(contentControl.control);
        console.log(currentContent.current.id);
        if (contentControl.control.mode === types.ZOOM_TOOL) {
            // const zoom = (Math.round(contentControl.control.data.ratio * 100) / 100) * 100;
            // changeZoom(zoom);
        }

        if (
            contentControl.control.mode === types.PLAY_TOOL ||
            contentControl.control.mode === types.ACK_PLAY
        ) {
            const now = new Date();
            if (!contentControl.control.data.isPlay)
                console.log(
                    `${now.toLocaleString() + '.' + now.getMilliseconds()} - [4]. pause 버튼 클릭`,
                );
            setIsPlay(contentControl.control.data.isPlay);
        }
    }, [contentControl]);

    const changeZoom = zoom => {
        // const video = videoStream && videoStream.current;
        // video.style.transform = `scale(${zoom * 0.01})`;
    };

    const init2DMode = () => {
        if (currentContent.current && currentContent.current.controls) {
            let control_play =
                currentContent.current.controls !== null
                    ? currentContent.current.controls.find(element => {
                          if (element && element.mode === types.PLAY_TOOL) return element;
                      })
                    : [];
            const result = control_play && control_play.data ? control_play.data.isPlay : true;
            setIsPlay(result);
        } else {
            setIsPlay(true);
        }
    };

    const updateVideoTrack = async () => {
        if (
            ((currentContent.current.user_id === currentUser &&
                currentContent.current.type === types.SCREEN_SHARE_TOOL) ||
                (currentContent.current.user_id === currentUser &&
                    currentContent.current.type === types.AR_CAM_TOOL)) &&
            currentContent.current.activate &&
            !camTrack
        ) {
            if (isMobile) {
                const video = videoStream && videoStream.current;
                let localStream = await getLocalStream();
                await localStream.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        track.enabled = true;
                        video.srcObject.addTrack(track);
                        setCamTrack(track);
                        changeTrack(track);
                    }
                });
                init2DMode();
            } else {
                const video = videoStream && videoStream.current;
                await video.srcObject.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        if (isMobile) {
                            track.enabled = false;
                        } else {
                            track.stop();
                        }
                    }
                });
            }
        }
    };

    const updateVideoTag = async () => {
        if (contents) {
            const localCamContent = contents.find(
                element =>
                    (element.user_id === currentUser && element.type === types.SCREEN_SHARE_TOOL) ||
                    (element.user_id === currentUser && element.type === types.AR_CAM_TOOL),
            );
            const video = videoStream && videoStream.current && videoStream.current.srcObject;

            if (video && localCamContent && localCamContent.activate) {
                video.getVideoTracks()[0].onended = () => {
                    closeContent(space.id, localCamContent.id);
                };
            }

            setIsCAM(localCamContent && localCamContent.activate ? true : false);
            currentContent.current = localCamContent;
            if (!localCamContent) {
                onOpenShareVideoSteam(false);

                if (video) {
                    await video.getTracks().forEach(track => {
                        if (track.kind === 'video') {
                            track.stop();
                            track.enabled = false;
                            changeTrack(track);
                            setCamTrack(null);
                        }
                    });
                }
            }
        }
    };

    const getLocalStream = async inputType => {
        const cameras = await getConnectedDevices('videoinput');
        const audios = await getConnectedDevices('audioinput');
        const stream = await openCamera(cameras, audios);
        return stream;
    };

    const openCamera = async (cameras, audios, minWidth, minHeight, maxFrame) => {
        let constraints = {
            audio: true,
            video: false,
        };

        if (cameras && cameras.length > 0) {
            constraints = {
                ...constraints,
                video: {
                    facingMode: 'environment',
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

    const openScreen = async () => {
        try {
            return await navigator.mediaDevices.getDisplayMedia({ video: true });
        } catch (e) {
            console.log('(ERROR)' + e.message);
        }
    };

    const shareScreen = async () => {
        const video = videoStream && videoStream.current;
        const stream = await openScreen();

        if (stream && video) {
            let videoTrack = stream.getVideoTracks()[0];
            if (video.srcObject) {
                await video.srcObject.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        video.srcObject.removeTrack(track);
                        videoTrack.enabled = true;
                    }
                });

                setCamTrack(videoTrack);
                video.srcObject.addTrack(videoTrack);
                changeTrack(videoTrack);
                console.log(video.srcObject.getVideoTracks());
            } else {
                video.srcObject = stream;
                subscribeWebRtcSocket(dispatch, spaceID, currentUser);
                joinWebRTC(spaceID, currentUser);
                peerConnectionSocket(dispatch, currentUser, spaceID, stream, users);
            }

            openScreenShare(spaceID, currentUser, {
                width: originSize && originSize.width ? originSize.width : 640,
                height: originSize && originSize.height ? originSize.height : 480,
            });
            return videoTrack;
        }
    };

    return (
        <div id={'video_' + currentUser} className={isCAM ? 'Video' : 'VideoNone'}>
            <video playsInline autoPlay muted ref={videoStream}></video>
        </div>
    );
};
export default LocalVideo;
