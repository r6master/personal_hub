import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import {
    joinWebRTC,
    peerConnectionSocket,
    subscribeWebRtcSocket,
    changeTrack,
} from '../../webrtcSocket';
import {
    notifyOpenScreenShare,
    notifyOpenCam,
    notifyUpdateNavigation,
    notifyCloseContent,
    notifyOpenContent,
} from '../../socket';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import { useScreenshot } from 'use-react-screenshot';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { v4 as uuid_v4 } from 'uuid';
import { isMobile } from 'react-device-detect';
import { formatTimeYYMMDDHHmmss } from '../../../../utils/formatTime';
import InfoNotification from '../../../Common/ETC/InfoNotification';
import { updateSpaceTempNote } from '../../../../actions';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { decrypt } from '../../../../utils/cipher';
import { convertResizeThumbnail } from '../../../../utils/convertResizeThumbnail';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const LocalVideo = props => {
    const dispatch = useDispatch();
    const {
        spaceID,
        currentUserID,
        onNotificationOpen,
        onOpenShareVideoSteam,
        isShareVideoStream,
        isComponentReset,
        content,
        isQuickCapture,
        setIsQuickCapture,
        isNote,
    } = props;
    const [isCAM, setIsCAM] = useState(false);
    const ref = useRef(null);
    const attendees = useSelector(state => state.space.users.attendees);
    const space = useSelector(state => state.space.info);
    const [isPlay, setIsPlay] = React.useState(true);
    const [image, takeScreenShot] = useScreenshot({
        type: 'image/jpeg',
        quality: 0.75,
    });
    const [camTrack, setCamTrack] = React.useState(null);
    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });
    const [originSize, setOriginSize] = React.useState(null);
    const [imageTrack, setImageTrack] = React.useState(null);
    const localTracks = React.useRef({
        audioTrack: null,
        videoTrack: null
    })
    const getImage = () => takeScreenShot(ref.current);

    useEffect(async () => {
        try {
            const agoraEngine = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
            // await agoraEngine.publish(Object.values(localTracks));
            const request = await axios.put(
                '/api/space_token',
                { space_id: spaceID },
                await checkTokenExpire(),
            );

            const { agora } = request.data;

            const agora_appid = decrypt(agora.agora_appid);
            const agora_app_certification = decrypt(agora.agora_app_certification)
            const agora_channel_name = agora.agora_channel_name;
            const token = agora.token;
            const zinnospace_userid = agora.zinnospace_userid;
            const uid = agora.uid;

            await setAudioTrack();
            await agoraEngine.join(agora_appid, agora_channel_name, token, uid);
            await agoraEngine.publish(localTracks.current.audioTrack);
                
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log(e.message);
            }
        }
        return async () => {
            const video = ref && ref.current;
            await video.srcObject.getTracks().forEach(track => {
                if (track.kind === 'video') {
                    track.stop();
                }
            });
        };
    }, []);

    const setAudioTrack = async () => {
        // An object specifying the types of media to request.
        var constraints = { audio: true, video: false };
        // A method to request media stream object.
        await navigator.mediaDevices
            .getUserMedia(constraints)
            .then(function (stream) {
                // Get all the available video tracks.
                var audioTracks = stream.getAudioTracks();
                console.log('Using video device: ' + audioTracks[0].label);
                // Create a custom video track.
                const agoraAudio = AgoraRTC.createCustomVideoTrack({
                    mediaStreamTrack: audioTracks[0],
                });
                localTracks.current = {
                    ...localTracks.current,
                    audioTrack: agoraAudio
                }
            })
            .catch(function (error) {
                console.log(error);
            });
    };

    const setVideoTrack = async () => {
        // An object specifying the types of media to request.
        var constraints = { audio: true, video: false };
        // A method to request media stream object.
        await navigator.mediaDevices
            .getUserMedia(constraints)
            .then(function (stream) {
                // Get all the available video tracks.
                var videoTracks = stream.getVideoTracks();
                console.log('Using video device: ' + videoTracks[0].label);
                // Create a custom video track.
                const agoraVideo = AgoraRTC.createCustomVideoTrack({
                    mediaStreamTrack: videoTracks[0],
                });
                localTracks.current = {
                    ...localTracks.current,
                    videoTrack: agoraVideo
                }
            })
            .catch(function (error) {
                console.log(error);
            });
    };

    useEffect(async () => {
        const videoSrcObject = ref && ref.current && ref.current.srcObject;
        if (isComponentReset && videoSrcObject) {
            await videoSrcObject.getTracks().forEach(track => {
                if (track.kind === 'video') {
                    track.stop();
                }
            });
        }
    }, [isComponentReset]);

    React.useEffect(async () => {
        if (
            content &&
            content.control &&
            content.control.isPlay !== undefined &&
            isPlay !== content.control.isPlay
        ) {
            setIsPlay(content.control.isPlay);
        }
    }, [content && content.control]);

    React.useEffect(async () => {
        if (!image) return;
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
            let control_data = {
                content_id: content.id,
                mode: types.PLAY_TOOL,
                data: {
                    isPlay: false,
                    url: result,
                },
            };
            notifyUpdateNavigation(control_data);
        }
    }, [image]);

    React.useEffect(async () => {
        if (isShareVideoStream) {
            if (isMobile) {
                notifyOpenCam({
                    width: originSize.width,
                    height: originSize.height,
                });
            } else {
                await shareScreen(true);
            }
        }
    }, [isShareVideoStream]);

    React.useEffect(() => {
        try {
            if (
                attendees[currentUserID].networkSpace === 'connected' &&
                attendees[currentUserID].networkWebrtc === 'disconnected'
            ) {
                subscribeWebRtcSocket(dispatch, spaceID, currentUserID);
                joinWebRTC(spaceID, currentUserID);
            }
        } catch (e) {}
    }, [attendees && attendees[currentUserID].networkWebrtc]);

    useEffect(() => {
        if (ref.current.srcObject === null) return;

        ref.current.srcObject.getTracks().forEach(track => {
            if (track.kind === 'audio') {
                track.enabled = !attendees[currentUserID].status.mute;
            }
        });
    }, [attendees && attendees[currentUserID].status.mute]);

    useEffect(() => {
        updateVideoTag();
    }, [content]);

    useEffect(() => {
        if (!content || ref.current.srcObject === null) return;
        updateVideoTrack();
    }, [content && content.isActivated]);

    React.useEffect(async () => {
        if (!isPlay) {
            stopVideo();
        }
    }, [isPlay]);

    React.useEffect(() => {
        if (content && content.isActivated && (isQuickCapture || isNote)) {
            const ratio = getRatio(
                ref.current.videoWidth,
                ref.current.videoHeight,
                ref.current.clientWidth,
                ref.current.clientHeight,
            );
            const canvas = document.createElement('canvas');
            canvas.width = ref.current.videoWidth * ratio;
            canvas.height = ref.current.videoHeight * ratio;
            canvas.getContext('2d').drawImage(ref.current, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(async function (blob) {
                const date = new Date();
                let title = '';
                if (content.info.type === types.AR_CAM_TOOL) {
                    title = `${content.openBy.name}'s Cam`;
                } else if (content.info.type === types.SCREEN_SHARE_TOOL) {
                    title = `${content.openBy.name}'s Screen`;
                }

                const result = await handleUploadContent({
                    title: `qc-${title}-${formatTimeYYMMDDHHmmss(date)}`,
                    size: blob.size,
                    blob: blob,
                });
                if (result.success) {
                    if (isQuickCapture) {
                        notifyOpenContent(result.contentId);
                        setIsQuickCapture(false);
                        setNotificationStatus({
                            ...notificationStatus,
                            open: true,
                            success: true,
                            successText: 'Capture completed!',
                            progress: 100,
                        });
                    }

                    if (isNote) {
                        dispatch(
                            updateSpaceTempNote({
                                contentId: content.id,
                                imageContentId: result.imageContentId,
                                url: result.url,
                            }),
                        );
                        setNotificationStatus({
                            ...notificationStatus,
                            open: true,
                            success: true,
                            successText: 'Uploaded!',
                            progress: 100,
                        });
                    }
                } else {
                    let content = '';
                    if (isQuickCapture) content = 'Quick Capture';
                    if (isNote) content = 'Note';
                    setNotificationStatus({
                        ...notificationStatus,
                        open: true,
                        text: `${content} could not be added`,
                        success: false,
                    });
                }
            });
        }
    }, [isQuickCapture, isNote]);

    const changeImageTrack = async isPlay => {
        if (!ref || !ref.current || !ref.current.srcObject || content.user_id !== currentUserID)
            return;
        const video = ref && ref.current;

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
                stopVideo(ref.current);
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
        const video = ref && ref.current;
        if (video.srcObject)
            await video.srcObject.getTracks().forEach(track => {
                if (track.kind === 'video' && track.readyState === 'live') {
                    track.enabled = true;
                    changeTrack(track);
                }
            });
    }, [attendees && Object.keys(attendees).length]);

    const stopVideo = async video => {
        const now = new Date();
        console.log(`${now.toLocaleString() + '.' + now.getMilliseconds()} - [5]. 이미지 생성시작`);
        getImage();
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
        const video = ref && ref.current;
        let ratio = getRatio(
            content.option.width,
            content.option.height,
            video.clientWidth,
            video.clientHeight,
        );
        canvas.width = content.option.width * ratio;
        canvas.height = content.option.height * ratio;
        let x = (canvas.width - content.option.width * ratio) / 2;
        let y = (canvas.height - content.option.height * ratio) / 2;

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
                    content.option.width * ratio,
                    content.option.height * ratio,
                );
        }, 100);
    }

    function stopCanvas() {
        clearInterval(intervalID);
    }

    const init2DMode = () => {
        if (content && content.controls) {
            let control_play =
                content.controls !== null
                    ? content.controls.find(element => {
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
        if (content && content.isActivated) {
            if (isMobile) {
                const video = ref && ref.current;
                await video.srcObject.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        track.enabled = true;
                    }
                });
                init2DMode();
            }
            setIsCAM(true);
        } else {
            setIsCAM(false);
        }
    };

    const updateVideoTag = async () => {
        if (content) {
            const video = ref && ref.current && ref.current.srcObject;

            if (
                video &&
                ((content.openBy.id === currentUserID &&
                    content.info.type === types.SCREEN_SHARE_TOOL) ||
                    (content.openBy.id === currentUserID &&
                        content.info.type === types.AR_CAM_TOOL)) &&
                content.isActivated
            ) {
                video.getVideoTracks()[0].onended = () => {
                    notifyCloseContent(content.id);
                };
                video.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        track.enabled = true;
                        changeTrack(track);
                    }
                });
                setIsCAM(true);
            } else {
                setIsCAM(false);
                onOpenShareVideoSteam(false);
                if (video) {
                    video.getTracks().forEach(track => {
                        if (track.kind === 'video') {
                            track.stop();
                            track.enabled = false;
                            changeTrack(track);
                            setCamTrack(null);
                        }
                    });
                }
            }
        } else {
            onOpenShareVideoSteam(false);
            setIsCAM(false);
            const video = ref && ref.current && ref.current.srcObject;
            if (video) {
                video.getTracks().forEach(track => {
                    if (track.kind === 'video') {
                        if (!isMobile) {
                            track.stop();
                        }
                        track.enabled = false;
                        changeTrack(track);
                        setCamTrack(null);
                    } else {
                    }
                });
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
        ref.current.srcObject = stream;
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
        const video = ref && ref.current;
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
            } else {
                video.srcObject = stream;
                subscribeWebRtcSocket(dispatch, spaceID, currentUserID);
                joinWebRTC(spaceID, currentUserID);
                peerConnectionSocket(dispatch, currentUserID, spaceID, stream);
            }

            notifyOpenScreenShare({
                width: originSize && originSize.width ? originSize.width : 640,
                height: originSize && originSize.height ? originSize.height : 480,
            });
            return videoTrack;
        } else {
            onOpenShareVideoSteam(false);
        }
    };

    const handleUploadContent = async values => {
        try {
            let axiosConfig = await checkTokenExpire();

            const DBrequest = await axios.post(
                '/api/resource',
                {
                    company_id: space.companyId,
                    privacy_level: space.privacyLevel,
                    size: values.size,
                    title: values.title,
                    type: types.QUICK_CAPTURE_TOOL,
                    updator_id: currentUserID,
                },
                await checkTokenExpire(),
            );

            const { is_success, result } = DBrequest.data;
            if (!is_success) {
                setNotificationStatus({
                    ...notificationStatus,
                    open: true,
                    text: 'Content could not be added',
                    success: false,
                });
                return;
            }

            let formData = new FormData();
            formData.append('file', values.blob);
            await convertResizeThumbnail(values.blob, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(async data => {
                formData.append('thumbnailFile', data.file);
            });
            formData.append('id', result);
            formData.append('type', types.QUICK_CAPTURE_TOOL);

            if (axiosConfig) {
                let timestamp = null;
                axiosConfig.onUploadProgress = progressEvent => {
                    timestamp = !timestamp ? Date.now() : timestamp;
                    const timeElapsed = Date.now() - timestamp;
                    const uploadSpeed = (progressEvent.loaded / (timeElapsed / 1000)).toFixed(2);
                    let value = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setNotificationStatus({
                        success: undefined,
                        open: true,
                        text: 'Uploading',
                        progress: value,
                    });
                };
            }

            const FileRequest = await axios.post('/api/uploadfile', formData, axiosConfig);

            return {
                success: FileRequest.data.is_success,
                contentId: result,
                imageContentId: FileRequest.data.result.id,
                url: FileRequest.data.result.url,
            };
        } catch (e) {
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${e.message}`,
            });
        }
    };

    const handleNotificationStatusClose = () => {
        setNotificationStatus({
            open: false,
            success: undefined,
            successText: '',
            failText: '',
            text: '',
            progress: 0,
        });
    };

    return (
        <>
            <div id={'video_' + currentUserID} className={isCAM ? 'Video' : 'VideoNone'}>
                <video playsInline autoPlay muted ref={ref} crossOrigin="anonymous"></video>
            </div>
            <InfoNotification
                isOpen={notificationStatus.open}
                progressValue={notificationStatus.progress}
                text={notificationStatus.text}
                onOpen={handleNotificationStatusClose}
                buttonText={'Cancel'}
                isSuccess={notificationStatus.success}
                successText={notificationStatus.successText}
                failText={notificationStatus.failText}
            />
        </>
    );
};
export default LocalVideo;
