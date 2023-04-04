import React, { useEffect, useRef, useState } from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { reconnectWebrtc } from '../../webrtcSocket';
import { formatTimeYYMMDDHHmmss } from '../../../../utils/formatTime';
import { notifyOpenContent } from '../../socket';
import InfoNotification from '../../../Common/ETC/InfoNotification';
import { updateSpaceTempNote } from '../../../../actions';
import { convertResizeThumbnail } from '../../../../utils/convertResizeThumbnail';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const RemoteVideo = props => {
    const {
        spaceID,
        userID,
        userStatus,
        content,
        currentUserID,
        isQuickCapture,
        setIsQuickCapture,
        isNote,
    } = props;
    const dispatch = useDispatch();
    const videoStream = useRef(null);
    const ref = useRef(null);
    const [isCAM, setIsCAM] = useState(false);
    const space = useSelector(state => state.space.info);
    const device = useSelector(state => state.space.localDevice);
    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });

    useEffect(() => {
        videoStream.current.srcObject = new MediaStream();
    }, [videoStream && videoStream.current]);

    useEffect(() => {
        try {
            if (videoStream.current.srcObject === null) return;

            videoStream.current.srcObject.getTracks().forEach(track => {
                if (track.kind == 'audio') {
                    track.enabled = device.speaker;
                }
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [device, device.speaker]);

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
                    track.enabled = device.speaker;
                    updateVideoTag();
                }
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [userStatus, device]);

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

    React.useEffect(() => {
        if (content && content.isActivated && (isQuickCapture || isNote)) {
            const ratio = getRatio(
                videoStream.current.videoWidth,
                videoStream.current.videoHeight,
                videoStream.current.clientWidth,
                videoStream.current.clientHeight,
            );
            const canvas = document.createElement('canvas');
            canvas.width = videoStream.current.videoWidth * ratio;
            canvas.height = videoStream.current.videoHeight * ratio;
            canvas
                .getContext('2d')
                .drawImage(videoStream.current, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(async function (blob) {
                const date = new Date();
                let title = ''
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
            <div id={'video_' + userID} className={isCAM ? 'Video' : 'VideoNone'} ref={ref}>
                <video playsInline autoPlay ref={videoStream} crossOrigin="anonymous"></video>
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
export default RemoteVideo;
