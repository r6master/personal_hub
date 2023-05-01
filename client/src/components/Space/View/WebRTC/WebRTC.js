import * as React from 'react';
import '../../Style/Spaces.css';
import { useSelector, useDispatch } from 'react-redux';
import * as types from '../../type';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { decrypt } from '../../../../utils/cipher';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import {
    notifyOpenScreenShare,
    notifyOpenCam,
    notifyCloseContent,
    notifyOpenContent,
    socketDisconnect,
} from '../../socket';
import { isMobile } from 'react-device-detect';
import { createBrowserHistory } from 'history';
import { formatTimeYYMMDDHHmmss } from '../../../../utils/formatTime';
import { updateSpaceTempNote, updateSpaceAgoraUser } from '../../../../actions';
import { convertResizeThumbnail } from '../../../../utils/convertResizeThumbnail';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const WebRTC = props => {
    const {
        currentUserID,
        isMute,
        onOpenShareVideoSteam,
        isShareVideoStream,
        isComponentReset,
        isQuickCapture,
        setIsQuickCapture,
        isNoteCapture,
        isSound,
        isSplitView,
    } = props;
    const space = useSelector(state => state.space);
    const agoraUser = useSelector(state => state.space.agora.users);
    const history = createBrowserHistory();
    const dispatch = useDispatch();
    const attendees = useSelector(state => state.space.attendees);
    const [isCAM, setIsCAM] = React.useState(false);
    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });
    const localTracks = React.useRef({
        audioTrack: null,
        videoTrack: null,
    });
    const agoraEngine = React.useRef();
    const ref = React.useRef();

    const leaveAgoraService = async () => {
        if (localTracks.current.videoTrack) {
            localTracks.current.videoTrack.stop();
            localTracks.current.videoTrack.close();
        }
        await agoraEngine.current.leave();
    };

    // 브라우저에 렌더링 시 한 번만 실행하는 코드
    React.useEffect(() => {
        (() => {
            window.addEventListener('popstate', leaveAgoraService);
        })();

        return () => {
            window.removeEventListener('popstate', leaveAgoraService);
        };
    }, []);

    React.useEffect(async () => {
        try {
            agoraEngine.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

            const agoraAppid = decrypt(space.agora.agora_appid);
            const agoraChannelName = space.agora.agora_channel_name;
            const token = space.agora.token;
            const uid = space.agora.uid;

            await getAudio();

            await agoraEngine.current.join(agoraAppid, agoraChannelName, token, uid);

            agoraEngine.current.on('user-published', async (user, mediaType) => {
                let spaceUserId = null;
                for (let key of Object.keys(attendees)) {
                    if (attendees[key].agora.uid === user.uid) {
                        spaceUserId = key;
                    }
                }

                await agoraEngine.current.subscribe(user, mediaType);
                console.log('subscribe success');
                if (mediaType == 'video') {
                    dispatch(
                        updateSpaceAgoraUser({
                            [user.uid]: { videoTrack: user.videoTrack },
                        }),
                    );
                }

                if (mediaType == 'audio') {
                    if (space.local_device.speaker) {
                        user.audioTrack.play();
                    } else {
                        user.audioTrack.stop();
                    }
                    dispatch(
                        updateSpaceAgoraUser({
                            [user.uid]: { audioTrack: user.audioTrack },
                        }),
                    );
                }

                agoraEngine.current.on('user-unpublished', async (user, mediaType) => {
                    if (mediaType == 'audio') {
                        dispatch(
                            updateSpaceAgoraUser({
                                [user.uid]: { audioTrack: null },
                            }),
                        );
                    }

                    if (mediaType == 'video') {
                        dispatch(
                            updateSpaceAgoraUser({
                                [user.uid]: { videoTrack: null },
                            }),
                        );
                    }
                    await agoraEngine.current.unsubscribe(user, mediaType);
                });
            });

            await agoraEngine.current.publish(localTracks.current.audioTrack);
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log(e.message);
            }
        }
    }, []);

    React.useEffect(async () => {
        try {
            if (isComponentReset) {
                if (localTracks.current.audioTrack) {
                    localTracks.current.audioTrack.stop();
                }

                if (localTracks.current.videoTrack) {
                    localTracks.current.videoTrack.close();
                    localTracks.current.videoTrack.stop();
                }

                if (agoraUser && Object.keys(agoraUser).length > 0)
                    for (let key of Object.keys(agoraUser)) {
                        if (!agoraUser[key].audioTrack) continue;
                        agoraUser[key].audioTrack.stop();
                    }
                await agoraEngine.current.leave();
            }
        } catch (e) {
            console.log(e);
        }
    }, [isComponentReset]);

    React.useEffect(async () => {
        try {
            return history.listen(async location => {
                if (history.action === 'PUSH' || history.action === 'POP') {
                    socketDisconnect();

                    if (localTracks.current.audioTrack) {
                        localTracks.current.audioTrack.stop();
                    }
                    if (localTracks.current.videoTrack) {
                        localTracks.current.videoTrack.close();
                        localTracks.current.videoTrack.stop();
                    }
                    if (agoraUser) {
                        for (let key of Object.keys(agoraUser)) {
                            if (agoraUser[key].audioTrack) agoraUser[key].audioTrack.stop();
                        }
                    }

                    await agoraEngine.current.leave();
                }
            });
        } catch (e) {
            console.log(e);
        }
    }, [history]);

    React.useEffect(() => {
        try {
            let content = space.contents.find(
                element =>
                    element.info.id === space.active_content &&
                    (element.info.type === types.SCREEN_SHARE_TOOL ||
                        element.info.type === types.AR_CAM_TOOL),
            );

            if (content && content.info.id === space.active_content && (isQuickCapture || isNoteCapture)) {
                let video = null;

                if (content.open_by.id === currentUserID) {
                    video = document.getElementById('video_' + localTracks.current.videoTrack._ID);
                } else {
                    const user = agoraUser[attendees[content.open_by.id].agora.uid];
                    video = document.getElementById('video_' + user.videoTrack._ID);
                }

                if (content && content.info.id === space.active_content && (isQuickCapture || isNoteCapture)) {
                    const ratio = getRatio(
                        video.videoWidth,
                        video.videoHeight,
                        ref.current.clientWidth,
                        ref.current.clientHeight,
                    );
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth * ratio;
                    canvas.height = video.videoHeight * ratio;
                    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
                    canvas.toBlob(async function (blob) {
                        const date = new Date();
                        let title = '';
                        if (content.info.type === types.AR_CAM_TOOL) {
                            title = `${content.open_by.first_name} ${content.open_by.last_name}'s Cam`;
                        } else if (content.info.type === types.SCREEN_SHARE_TOOL) {
                            title = `${content.open_by.first_name} ${content.open_by.last_name}'s Screen`;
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

                            if (isNoteCapture) {
                                dispatch(
                                    updateSpaceTempNote({
                                        contentId: content.info.id,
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
                            if (isNoteCapture) content = 'Note';
                            setNotificationStatus({
                                ...notificationStatus,
                                open: true,
                                text: `${content} could not be added`,
                                success: false,
                            });
                        }
                    });
                }
            }
        } catch (e) {
            console.log(e.message);
        }
    }, [isQuickCapture, isNoteCapture]);

    AgoraRTC.onMicrophoneChanged = async changedDevice => {
        // When plugging in a device, switch to a device that is newly plugged in.
        if (changedDevice.state === 'ACTIVE') {
            localTracks.current.audioTrack.setDevice(changedDevice.device.deviceId);
            // Switch to an existing device when the current device is unplugged.
        } else if (changedDevice.device.label === localTracks.current.audioTrack.getTrackLabel()) {
            const oldMicrophones = await AgoraRTC.getMicrophones();
            oldMicrophones[0] &&
                localTracks.current.audioTrack.setDevice(oldMicrophones[0].deviceId);
        }
    };
    AgoraRTC.onCameraChanged = async changedDevice => {
        // When plugging in a device, switch to a device that is newly plugged in.
        if (changedDevice.state === 'ACTIVE') {
            localTracks.current.videoTrack.setDevice(changedDevice.device.deviceId);
            // Switch to an existing device when the current device is unplugged.
        } else if (changedDevice.device.label === localTracks.current.videoTrack.getTrackLabel()) {
            const oldCameras = await AgoraRTC.getCameras();
            oldCameras[0] && localTracks.current.videoTrack.setDevice(oldCameras[0].deviceId);
        }
    };

    const getAudio = async () => {
        if (!localTracks.current.audioTrack) {
            localTracks.current.audioTrack = await AgoraRTC.createMicrophoneAudioTrack({
                encoderConfig: 'speech_standard',
            });
        }
    };

    React.useEffect(async () => {
        let contents = space.contents.filter(
            element =>
                element.info.id === space.active_content &&
                (element.info.type === types.SCREEN_SHARE_TOOL ||
                    element.info.type === types.AR_CAM_TOOL),
        );
        if ((contents && contents.length > 0) || isSplitView) {
            setIsCAM(true);
        } else {
            setIsCAM(false);
        }
    }, [space.active_content]);

    React.useEffect(async () => {
        if (!agoraUser) return;
        for (let key of Object.keys(agoraUser)) {
            if (!agoraUser[key].audioTrack) continue;

            if (isSound) {
                agoraUser[key].audioTrack.play();
            } else {
                agoraUser[key].audioTrack.stop();
            }
        }
    }, [isSound]);

    React.useEffect(() => {
        if (!localTracks || !localTracks.current || !localTracks.current.audioTrack) return;
        if (isMute) {
            localTracks.current.audioTrack.setEnabled(false);
        } else {
            localTracks.current.audioTrack.setEnabled(true);
        }
    }, [isMute]);

    React.useEffect(async () => {
        try {
            if (isShareVideoStream) {
                if (isMobile) {
                    if (localTracks.current.videoTrack) {
                        localTracks.current.videoTrack.close();
                        localTracks.current.videoTrack.stop();
                    }
                    localTracks.current.videoTrack = await AgoraRTC.createCameraVideoTrack({
                        encoderConfig: '1080p',
                        facingMode: 'environment',
                    });
                    await agoraEngine.current.publish(localTracks.current.videoTrack);
                    if (localTracks.current.videoTrack) {
                        localTracks.current.videoTrack.play('AgoraViwer_' + currentUserID, {
                            fit: 'revert',
                            mirror: false,
                        });
                    }
                    notifyOpenCam({
                        width: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                            .width,
                        height: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                            .height,
                    });
                } else {
                    const stream = await openScreen();

                    if (stream) {
                        if (localTracks.current.videoTrack) {
                            localTracks.current.videoTrack.close();
                            localTracks.current.videoTrack.stop();
                        }
                        var videoTracks = stream.getVideoTracks();
                        localTracks.current.videoTrack = AgoraRTC.createCustomVideoTrack({
                            mediaStreamTrack: videoTracks[0],
                        });
                        await agoraEngine.current.publish(localTracks.current.videoTrack);
                        localTracks.current.videoTrack.play('AgoraViwer_' + currentUserID, {
                            fit: 'revert',
                            mirror: false,
                        });

                        notifyOpenScreenShare({
                            width: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                                .width,
                            height: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                                .height,
                        });
                    } else {
                        onOpenShareVideoSteam(false);
                    }
                }
            }
        } catch (e) {
            console.log(e);
        }
    }, [isShareVideoStream]);

    React.useEffect(() => {
        if (!agoraUser || !attendees) return;
        for (let key of Object.keys(attendees)) {
            if (key === currentUserID) continue;

            if (attendees[key].agora.uid) {
                if (
                    agoraUser[attendees[key].agora.uid] &&
                    agoraUser[attendees[key].agora.uid].videoTrack
                )
                    agoraUser[attendees[key].agora.uid].videoTrack.play('AgoraViwer_' + key, {
                        fit: 'revert',
                        mirror: false,
                    });
            }
        }
    }, [attendees, agoraUser]);

    React.useEffect(async () => {
        try {
            const contents = space.contents.filter(
                element =>
                    element.info.type === types.SCREEN_SHARE_TOOL ||
                    element.info.type === types.AR_CAM_TOOL,
            );
            const localContent = contents.find(element => element.open_by.id === currentUserID);
            if (!localContent) {
                onOpenShareVideoSteam(false);
                if (localTracks.current.videoTrack) {
                    localTracks.current.videoTrack.close();
                    localTracks.current.videoTrack.stop();
                    await agoraEngine.current.unpublish(localTracks.current.videoTrack);
                    updateVideoTag({
                        isActivated: false,
                        open_by: {
                            id: currentUserID,
                        },
                    });
                }
            } else {
                updateVideoTag({
                    isActivated: true,
                    open_by: {
                        id: currentUserID,
                    },
                });
            }

            if (agoraUser)
                for (let key of Object.keys(attendees)) {
                    if (agoraUser[attendees[key].agora.uid])
                        updateVideoTag({
                            isActivated: false,
                            open_by: {
                                id: key,
                            },
                        });
                }

            for (let content of contents) {
                updateVideoTag({...content, isActivated: content.info.id === space.active_content});
                if (content.open_by.id === currentUserID) {
                    if (localTracks.current.videoTrack)
                        localTracks.current.videoTrack.on('track-ended', () => {
                            onOpenShareVideoSteam(false);
                            if (!isMobile) {
                                notifyCloseContent(content.info.id);
                            }
                        });
                }
            }
        } catch (e) {
            console.log(e);
        }
    }, [space && space.active_content]);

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

    const handleUploadContent = async values => {
        try {
            let axiosConfig = await checkTokenExpire();

            const DBrequest = await axios.post(
                '/api/resource',
                {
                    company_id: space.info.company_id,
                    privacy_level: space.info.privacy_level,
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
            await convertResizeThumbnail(values.blob, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(
                async data => {
                    formData.append('thumbnailFile', data.file);
                },
            );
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

    const openScreen = async () => {
        try {
            return await navigator.mediaDevices.getDisplayMedia({ video: true });
        } catch (e) {
            console.log('(ERROR)' + e.message);
        }
    };

    const updateVideoTag = async content => {
        let video = null;
        if (content.isActivated) {
            video = document.getElementById('AgoraViwer_' + content.open_by.id);
            if (video) {
                video.className = 'Video';
            }
        } else {
            video = document.getElementById('AgoraViwer_' + content.open_by.id);
            if (isSplitView) return;
            if (video) video.className = 'VideoNone';
        }
    };

    const renderViewer = () => {
        let result = [];
        for (let key of Object.keys(attendees)) {
            result.push(<div id={'AgoraViwer_' + key} className="VideoNone"></div>);
        }
        return result;
    };

    return (
        <div id="WebRTC" className={isCAM ? 'WebRTCContainer' : 'VideoNone'} ref={ref}>
            {renderViewer()}
        </div>
    );
};
export default WebRTC;
