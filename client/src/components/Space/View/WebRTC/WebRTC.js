import * as React from 'react';
import '../../Style/Spaces.css';
import { useSelector, useDispatch } from 'react-redux';
import * as types from '../../type';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { decrypt } from '../../../../utils/cipher';
import {
    notifyOpenScreenShare,
    notifyOpenCam,
    notifyAgoraJoin,
    notifyAgoraLeft,
} from '../../socket';
import {
    setSpaceSelectedDeviceID,
    updateSpaceUserWebRtcTrack,
    updateSpaceLocalDevice,
    setAgoraConnectionStatus,
    setVideoSource,
    removeSpaceContent
} from '../../../../actions';
import * as logger from '../../../../utils/logger';
import { getDevicesList } from '../../../../utils/getDevicesList';

const WebRTC = props => {
    const { currentUserID, isScreenShare, isSendAudio, isPlaySound, handleExit } =
        props;
    const space = useSelector(state => state.space);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const webRtcSessions = useSelector(state => state.space.webrtc_sessions);
    const spaceUsers = useSelector(state => state.space.attendees);
    const isStreamingAvailable = useSelector(state => space.status.is_streaming_available);
    const isAgoraConnected = useSelector(state => state.space.status.is_agora_connected);
    const selectedCamID = useSelector(state => state.space.local_device.selected_cam);
    const selectedMicID = useSelector(state => state.space.local_device.selected_mic);
    const videoSource = useSelector(state => state.space.local_device.video_source);
    const dispatch = useDispatch();
    const localTracks = React.useRef({
        audioTrack: null,
        videoTrack: null,
    });
    const agoraEngine = React.useRef();
    const ref = React.useRef();
    const agoraUid = React.useRef();
    const agoraUsers = React.useRef({});
    const [userSessionInfo, setUserSessionInfo] = React.useState({});
    const [trackHistory, setTrackHistory] = React.useState({});

    const videoTrackConfig = {
        width: { ideal: 960, min: 640, max: 1280 },
        // Specify a value range and an ideal value
        height: { ideal: 540, min: 360, max: 720 },
        frameRate: 20,
        bitrateMin: 400,
        bitrateMax: 3000,
        optimizationMode: 'detail',
    };

    const camOption = {
        audio: true,
    }

    const screenShareOption = {
        audio: false, 
        video: true
    }

    const audioTrackConfig = {
        AEC: true, // Enable acoustic echo cancellation, which is enabled by default.
        AGC: true, // Enable automatic gain control, which is enabled by default.
        ANS: true, // Enable automatic noise suppression, which is enabled by default.
    };

    const AUTO_QUIT_STREAMING_TIME = 1000 * 60 * 5; //5분

    React.useEffect(() => {
        async function fetchInitData() {
            console.log('initializing WebRTC');

            //아고라 초기화
            await initWebRTC();
            const devicesList = await getDevicesList();

            //로컬 디바이스 목록 가져오기
            dispatch(updateSpaceLocalDevice({ deviceType: 'camera', data: devicesList.camList }));
            dispatch(updateSpaceLocalDevice({ deviceType: 'mic', data: devicesList.micList }));

            // mic 선택 초기화
            if(devicesList.micList.length > 0) {
                dispatch(
                    setSpaceSelectedDeviceID({
                        deviceType: 'mic',
                        data: {deviceId: devicesList.micList[0].deviceId}
                    }),
                );
            }

            //cam mic 선택 초기화
            if(devicesList.camList.length > 0) {
                dispatch(
                    setSpaceSelectedDeviceID({
                        deviceType: 'camera',
                        data: {deviceId: devicesList.camList[0].deviceId}
                    }),
                );
            }

        }

        fetchInitData();

        return () => {
            handleLeave();

            if (process.env.REACT_APP_AGORA_CLOUD_PROXY === 'cloudProxy') {
                if(agoraEngine.current) {
                    console.log('turning off proxy server');
                    agoraEngine.current.stopProxyServer();
                }
            }
        };
    }, []);    

    React.useEffect(() => {
        //적응적 스트리밍 연결
        console.log(`STERAMING AVAILABLITY STATUS ${isStreamingAvailable}`);

        if(isStreamingAvailable) {
            //스트리밍 연결
            if(!space.agora.agora_appid) return;

            async function fetchAgoraConnection() {
                //아고라 스트리밍 연결
                console.log('joinning WebRTC channel');
                await joinWebRtcChannel();
            }

            if(!isAgoraConnected) {
                fetchAgoraConnection();
            }
        } else {
            //동참했던 유저들이 나가면 5분후 스트리밍 종료
            console.log('no on left in the streaming channel, wait 5mins to decide leave agora channel');
            
            setTimeout(() => {
                //여전히 스트리밍 참여자가 없는지 확인
                if(!isStreamingAvailable) {
                    console.log('streaming has not been available for 5mins, leave agora channel');
                    handleLeave();
                }
            }, AUTO_QUIT_STREAMING_TIME);
        }
    }, [isStreamingAvailable]);

    React.useEffect(() => {
        //마이크 송출 핸들링
        if (isAgoraConnected) {
            async function fetchAudioData() {
                console.log(`audio send updated : ${videoSource}`);
                await publishUnpublishAudioTrack(isSendAudio);
            }
            fetchAudioData();
        } else {
            console.log('agora is not connected yet');
        }

    }, [isAgoraConnected, isSendAudio]);

    React.useEffect(() => {
        //publish video track when isSendVideo is true and isaooraconnected is true
        //unpublish video track when isSendVideo is false and isaooraconnected is true
        if (isAgoraConnected) {
            async function fetchVideoData() {
                console.log(`videoSource updated : ${videoSource}`);

                await publishUnpublishVideoTrack(videoSource ? true : false);
            }
            fetchVideoData();
        } else {
                console.log('agora is not connected yet');
            if(!isStreamingAvailable && videoSource) {
                alert('you are the only one in the space, can not streaming');
            }
        }
    }, [isAgoraConnected, videoSource]);

    React.useEffect(() => {
    }, [space.agora.agora_appid]);

    React.useEffect(() => {
        if(!isAgoraConnected) return;
        //사용자 오디오 소스 변경 적용
        if (localTracks.current.audioTrack && selectedMicID) {
            localTracks.current.audioTrack.setDevice(selectedMicID);
        }
    }, [selectedMicID, isAgoraConnected]);

    React.useEffect(() => {
        if (!agoraUsers || !agoraUsers.current) return;
        //사운드 재생 핸들링
        for (let key of Object.keys(agoraUsers.current)) {
            if (!agoraUsers.current[key].audioTrack) continue;
            if (isPlaySound) {
                agoraUsers.current[key].audioTrack.play();
            } else {
                agoraUsers.current[key].audioTrack.stop();
            }
        }
    }, [isPlaySound]);

    React.useEffect(() => {
       //아고라 사용자 퍼블리쉬 됐을때 재생 요청, 언퍼블리 됐을때 멈춤은 아고라 핸들러에서 처리
       if(Object.keys(spaceUsers).length === 0) return;

       console.log(JSON.stringify(spaceUsers));

    }, [spaceUsers]);

    React.useEffect(() => {
        /*
        const handleCamera = async () => {
            if (!spaceAgoraUsers) return;
            let videoLabel;
            const uid = agoraUid.current;
            if (isSendVideo) {
                if (localTracks.current?.videoTrack) {
                    localTracks.current.videoTrack.close();
                    localTracks.current.videoTrack.stop();
                    await agoraEngine.current?.unpublish(localTracks.current.videoTrack);
                }

                const constraints = (window.constraints = {
                    audio: true,
                    video: { deviceId: selectedCamID },
                });
                // A method to request media stream object.
                await navigator.mediaDevices
                    .getUserMedia(constraints)
                    .then(function (stream) {
                        // Get all the available video tracks.
                        const videoTracks = stream.getVideoTracks();

                        videoLabel = videoTracks[0].label;
                        console.log('Using video device: ' + videoTracks[0].label);
                        // Create a custom video track.
                        localTracks.current.videoTrack = AgoraRTC.createCustomVideoTrack({
                            mediaStreamTrack: videoTracks[0],
                            ...videoTrackConfig,
                        });

                        // // 처음 선택된 cam device label 정보 초기화
                        // if (!selectedCamID) {
                        //     dispatch(
                        //         setSpaceSelectedDeviceID({
                        //             deviceType: 'cam',
                        //             data: { label: videoTracks[0].label },
                        //         }),
                        //     );
                        // }
                    })
                    .catch(function (error) {
                        console.log(error);
                    });

                await agoraEngine.current?.publish(localTracks.current.videoTrack);
                setUserSessionInfo({
                    [uid]: {
                        videoTrack: localTracks.current.videoTrack,
                        videoLabel: videoLabel,
                    },
                });

                // 사용자가 이미 cam을 연 상태에서 다른 cam device를 선택하면
                // videoTrack만 바꿔주고 openCam은 하지 않는다.
                if (
                    spaceAgoraUsers[currentUserID]?.videoTrack &&
                    spaceAgoraUsers[currentUserID]?.videoLabel
                )
                    return;
                if (!localTracks.current.videoTrack._originMediaStreamTrack) return;
                notifyOpenCam(windowInfo.active_window, {
                    width: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                        .width,
                    height: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                        .height,
                });
            } else {
                // cam이 꺼질때
                if (spaceAgoraUsers[currentUserID]?.uid) {
                    dispatch(
                        updateSpaceUserWebRtcSession({
                            [currentUserID]: {
                                // ...agoraUser[storeAgoraUser[currentUserID].uid],
                                videoTrack: null,
                                videoLabel: null,
                            },
                        }),
                    );
                }
            }
        };

        handleCamera();
        */
    }, [videoSource, selectedCamID]);

    React.useEffect(() => {
        console.log(`[isScreenShare, screenStream] : ${isScreenShare}`);
        /*
        async function fetchData() {
            try {
                if (isScreenShare && screenStream) {
                    const uid = agoraUid.current;
                    // FIXME:
                    if (
                        spaceAgoraUsers[currentUserID] &&
                        spaceAgoraUsers[currentUserID]?.videoLabel
                    ) {
                        dispatch(
                            updateSpaceUserWebRtcSession({
                                [currentUserID]: {
                                    videoTrack:
                                        userSessionInfo[spaceAgoraUsers[currentUserID].uid].videoTrack,
                                    videoLabel: null,
                                },
                            }),
                        );
                    }

                    if (screenStream) {
                        if (localTracks.current?.videoTrack) {
                            localTracks.current.videoTrack.close();
                            localTracks.current.videoTrack.stop();
                            await agoraEngine.current?.unpublish(localTracks.current.videoTrack);
                        }
                        var videoTracks = screenStream.getVideoTracks();
                        localTracks.current.videoTrack = AgoraRTC.createCustomVideoTrack({
                            mediaStreamTrack: videoTracks[0],
                            ...videoTrackConfig,
                        });
                        await agoraEngine.current?.publish(localTracks.current.videoTrack);
                        setUserSessionInfo({
                            [uid]: { videoTrack: localTracks.current.videoTrack },
                        });
                        notifyOpenScreenShare(windowInfo.active_window, {
                            width: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                                .width,
                            height: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                                .height,
                        });
                    } else {
                        onStartScreenShare(false);
                    }
                }
                // }
            } catch (e) {
                console.log(e);
            }
        }
        fetchData();
        */
    }, [isScreenShare]);

    React.useEffect(() => {
        console.log(`[space.contents] : ${space.contents}`);
        // async function fetchVideoClosing() {
        //     const contents = space.contents.filter(
        //         element =>
        //             element.info.type === types.SCREEN_SHARE_TOOL ||
        //             element.info.type === types.AR_CAM_TOOL,
        //     );
        //     const localContent = contents.find(element => element.open_by.id === currentUserID);
        //     if (!localContent) {
        //         onStartScreenShare(false);
        //         // onStopCam()
        //         if (
        //             localTracks.current &&
        //             localTracks.current.videoTrack &&
        //             spaceUsers[currentUserID]?.agora?.video_track
        //         ) {
        //             await agoraEngine.current.unpublish(localTracks.current.videoTrack);
        //             localTracks.current.videoTrack.close();

        //             dispatch(
        //                 updateSpaceUserWebRtcSession({
        //                     userID: currentUserID,
        //                     videoTrack: null,
        //                 })
        //             )
        //         }
        //     }
        // }
        // if(space?.contents) {
        //     fetchVideoClosing();
        // }
    }, [space.contents]);

    //make a function that handles agora leave and stop streaming and release devices
    const handleLeave = () => {
        //로컬 트랙 정리
        handleVideoTrackStop();
        handleAudioTrackStop();

        dispatch(setVideoSource(null));

        //아고라 정리
        // if (userSessionInfo) {
        //     for (let key of Object.keys(userSessionInfo)) {
        //         if (userSessionInfo[key].audioTrack) userSessionInfo[key].audioTrack.stop();
        //     }
        // }
        agoraEngine.current.leave();


        dispatch(setAgoraConnectionStatus(false));

        console.log('streaming and agora channel leave completed');
        notifyAgoraLeft();
    };

    const handleVideoTrackStop = async () => {
        if(agoraEngine.current.localTracks.filter(track=>track.trackMediaType === 'video').length > 0) {
            await agoraEngine.current.unpublish(localTracks.current.videoTrack);
            console.log('unsubscribe existing agora video track');
        }

        if (localTracks.current.videoTrack) {
            localTracks.current.videoTrack.stop();
            localTracks.current.videoTrack.close();

            // dispatch(setVideoSource(null));
            console.log('video track stopped');
        } else {
            console.log('video track requested to stop but it is not playing');
        }
    }

    const handleAudioTrackStop = async () => {
        if(agoraEngine.current.localTracks.filter(track=>track.trackMediaType === 'audio').length > 0) {
            await agoraEngine.current.unpublish(localTracks.current.audioTrack);
            console.log('unsubscribe existing agora audio track');
        }

        if (localTracks.current.audioTrack) {
            localTracks.current.audioTrack.stop();
            localTracks.current.audioTrack.close();

            console.log('audio track stopped');
        } else {
            console.log('audio track requested to stop but it is not playing');
        }
    }

    AgoraRTC.onMicrophoneChanged = async changedDevice => {
        const devicesList = await getDevicesList('mic');
        dispatch(updateSpaceLocalDevice({ deviceType: 'mic', data: devicesList.micList }));
        // When plugging in a device, switch to a device that is newly plugged in.
        if (changedDevice.state === 'ACTIVE') {
            localTracks.current.audioTrack?.setDevice(changedDevice.device.deviceId);
            // Switch to an existing device when the current device is unplugged.
        } else if (changedDevice.device.label === localTracks.current.audioTrack.getTrackLabel()) {
            const oldMicrophones = await AgoraRTC.getMicrophones();
            oldMicrophones[0] &&
                localTracks.current.audioTrack?.setDevice(oldMicrophones[0].deviceId);
        }

        logger.debug(`MicrophoneChanged to ${changedDevice.state}`, true);
    };
    AgoraRTC.onCameraChanged = async changedDevice => {
        console.log(`camera state changed ${changedDevice.state}`)
        //화면보호기 들어갔을때 처리
        if(changedDevice.state === 'INACTIVE') {
            handleExit();

            // localTracks.current.audioTrack = null;
            // localTracks.current.videoTrack = null;

            // const localOpenCam = space.contents?.filter(content=>(content.info.type === 'cam' || content.info.type === 'screen_share') && content.open_by.id === currentUserID);
            // if(localOpenCam.length > 0) {
            //     localOpenCam.forEach(content => {
            //         dispatch(
            //             removeSpaceContent(
            //                 windowInfo.target_window,
            //                 content.space_content_id,
            //             ),
            //         );
            //     })
            // }
        } 
        // else if(changedDevice.state === 'ACTIVE') {
            // console.log(isSendAudio, videoSource);
        // }
        // const devicesList = await getDevicesList('cam');
        // dispatch(updateSpaceLocalDevice({ deviceType: 'cam', data: devicesList.camList }));

        // if (!localTracks.current.videoTrack) return;
        // // When plugging in a device, switch to a device that is newly plugged in.
        // if (changedDevice.state === 'ACTIVE') {
        //     localTracks.current.videoTrack?.setDevice(changedDevice.device.deviceId);
        //     // Switch to an existing device when the current device is unplugged.
        // } else if (changedDevice.device.label === localTracks.current.videoTrack.getTrackLabel()) {
        //     const oldCameras = await AgoraRTC.getCameras();
        //     oldCameras[0] && localTracks.current.videoTrack?.setDevice(oldCameras[0].deviceId);
        // }

        // logger.debug(`CameraChanged to ${changedDevice.state}`, true);
    };

    AgoraRTC.onPlaybackDeviceChanged = info => {
        console.log('speaker changed!', info.state, info.device);

        logger.debug(`PlaybackDeviceChanged to ${info.state}`, true);
    };

    const getAudioTrack = async () => {
        handleAudioTrackStop();

        localTracks.current.audioTrack = await AgoraRTC.createMicrophoneAudioTrack(
            audioTrackConfig,
        );

        return localTracks.current.audioTrack?._originMediaStreamTrack ? true : false;
    };

    const getVideoTrack = async () => {
        handleVideoTrackStop();

        if (videoSource === 'camera') {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    ...camOption,
                    video: { deviceId: selectedCamID },
                });
                const videoTrack = stream.getVideoTracks()[0];

                console.log('Using video device: ' + videoTrack.label);

                localTracks.current.videoTrack = AgoraRTC.createCustomVideoTrack({
                    mediaStreamTrack: videoTrack,
                    ...videoTrackConfig,
                });

                videoTrack.addEventListener('ended', () => {
                    console.log('video track-end dected');
                    handleVideoTrackStop();
                    dispatch(setVideoSource(null));
                });

                return localTracks.current.videoTrack?._originMediaStreamTrack ? true : false;
            } catch (error) {
                dispatch(setVideoSource(null));
                console.log(error);
                alert(error.message);
                return null;
            }
        } else if (videoSource === 'screen_share') {
            try {
                const stream = await navigator.mediaDevices.getDisplayMedia(screenShareOption);
                const videoTrack = stream.getVideoTracks()[0];

                localTracks.current.videoTrack = AgoraRTC.createCustomVideoTrack({
                    mediaStreamTrack: videoTrack,
                    ...videoTrackConfig,
                });

                videoTrack.addEventListener('ended', () => {
                    console.log('video track-end detected');
                    handleVideoTrackStop();
                    dispatch(setVideoSource(null));
                });

                return localTracks.current.videoTrack?._originMediaStreamTrack ? true : false;
            } catch (error) {
                dispatch(setVideoSource(null));
                console.log(error);
                alert(error.message);
                return null;
            }
        } else {
            alert('getting video track failed');
            return null;
        }
    };

    const initWebRTC = async () => {
        try {
            agoraEngine.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

            // Enable dual-stream mode.
            agoraEngine.current.enableDualStream();

            if (process.env.REACT_APP_AGORA_CLOUD_PROXY === 'cloudProxy') {
                console.log('turning on proxy');
                agoraEngine.current.startProxyServer(3);
                agoraEngine.current.on('is-using-cloud-proxy', isUsingProxy => {
                    if (isUsingProxy === true) {
                        console.log('Cloud proxy service activated');
                    } else {
                        console.log('Proxy service failed');
                    }
                });
            }

            agoraEngine.current.on('connection-state-change', async curState => {
                logger.debug(`Connection state changed ${curState}`, true);
            });
            agoraEngine.current.on('connection-lost', async e => {
                logger.debug(`Connection lost ${e}`, true);
            });
            agoraEngine.current.on('connection-interrupted', async e => {
                logger.debug(`Connection interrupted ${e}`, true);
            });
            agoraEngine.current.on('live-streaming-warning', async warning => {
                logger.debug(`live-streaming-warning ${warning}`, true);
            });
            agoraEngine.current.on('live-streaming-error', async err => {
                logger.debug(`Live streaming error ${err}`, true);
            });
            agoraEngine.current.on('content-inspect-error', async e => {
                console.log('Content inspect error!!', e);
            });
            agoraEngine.current.on('exception', async e => {
                logger.debug(`exception occured ${JSON.stringify(e)}`, true);
            });
            agoraEngine.current.on('is-using-cloud-proxy', async isUsingProxy => {
                logger.debug(`using proxy ${isUsingProxy}`, true);
            });
            agoraEngine.current.on('user-joined', async user => {
                logger.debug(`user joined as ${user.uid}`, true);
            });
            agoraEngine.current.on('user-left', async user => {
                logger.debug(`user left as ${user.uid}`, true);
            });

            agoraEngine.current.on('stream-type-changed', (uid, streamType) => {
                //특정 유저의 스트리밍 속도가 변화됨
                //0: High-bitrate, high-resolution video stream.
                //1: Low-bitrate, low-resolution video stream.
                try {

                    const matchedUserID = Object.keys(webRtcSessions).find(user => user.uid === uid);
                    let userName = uid;
                    if(matchedUserID.length !==0) {
                        userName = spaceUsers[matchedUserID].info.first_name + ' ' + spaceUsers[matchedUserID].info.last_name;
                    }

                    console.log(`user's stream type changed ${userName} ${streamType === 0 ? 'low' : 'high'}`);

                    if (streamType === 0) {
                        //high bitrate
                        //set low video mode when target user's network is not good
                        agoraEngine.current.setStreamFallbackOption(uid, 1);
                    } else if (streamType === 1) {
                        //low bitrate
                        //set high video mode when target user's network is good
                        agoraEngine.current.setStreamFallbackOption(uid, 0);
                    
                    }
                } catch (error) {
                    console.log(error);
                }
            });

            agoraEngine.current.on('network-quality', quality => {
                if (quality.uplinkNetworkQuality > 2 || quality.downlinkNetworkQuality > 2) {
                    logger.debug(
                        `bad network-quality(excellent *1<---->5* poor) up:${quality.uplinkNetworkQuality}-down${quality.downlinkNetworkQuality}`,
                        true,
                    );
                }
            });

            agoraEngine.current.on('user-published', async (user, mediaType) => {
                logger.debug(`other user(${user}) published ${mediaType}, subscibe it`);

                await agoraEngine.current.subscribe(user, mediaType);
                if (mediaType === 'video') {
                    dispatch(
                        updateSpaceUserWebRtcTrack({
                            uid: user.uid,
                            videoTrack: user.videoTrack
                        })
                    );
                }

                if (mediaType === 'audio') {
                    //만약에 로컬 트랙이 아직 없으면 생성
                    dispatch(
                        updateSpaceUserWebRtcTrack({
                            uid: user.uid,
                            audioTrack: user.audioTrack
                        })
                    );

                    user.audioTrack.play();
                    
                }

                agoraEngine.current.on('user-unpublished', async (user, mediaType) => {
                    logger.debug(`user(${user.uid}) unpublished ${mediaType} success`, true);

                    if (mediaType === 'audio') {
                        if (user.audioTrack) {
                            await agoraEngine.current.unsubscribe(user, mediaType);
                        }
                        
                        dispatch(
                            updateSpaceUserWebRtcTrack({
                                uid: user.uid, 
                                audioTrack: null
                            })
                        );
                    }

                    if (mediaType === 'video') {
                        if (user.videoTrack) {
                            await agoraEngine.current.unsubscribe(user, mediaType);
                        }

                        dispatch(
                            updateSpaceUserWebRtcTrack({
                                uid: user.uid, 
                                videoTrack: null
                            })
                        );
                    }
                });
            });

            agoraEngine.current.on('ConnectionStateChanged', (newState, reason) => {
                logger.debug(`ConnectionStateChanged to ${newState}, ${reason}`, true);
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.error(e.message);
            }
        }
    };

    const joinWebRtcChannel = async () => {
        try {
            const agoraAppid = decrypt(space.agora.agora_appid);
            const agoraChannelName = space.agora.agora_channel_name;
            const token = space.agora.token;
            const uid = null;

            const agora = await agoraEngine.current.join(agoraAppid, agoraChannelName, token, uid);
            notifyAgoraJoin({
                [currentUserID]: {
                    uid: agora,
                },
            });
            agoraUid.current = agora;

            dispatch(setAgoraConnectionStatus(true));
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.error(e.message);
            }
        }
    };

    const publishUnpublishAudioTrack = async (isEnable) => {
        try {
            if (isEnable) {
                if (!localTracks.current.audioTrack || localTracks.current.audioTrack._isClosed) {
                    const result = await getAudioTrack();

                    if (!result) {
                        throw new Error('local audio track is not available');
                    }
                }
                await agoraEngine.current.publish(localTracks.current.audioTrack);

                console.log('local audio track published');

                dispatch(
                    updateSpaceUserWebRtcTrack({
                        userID: currentUserID,
                        audioTrack: localTracks.current.audioTrack,
                    })
                );
            } else {
                if(localTracks.current.audioTrack) {
                    await agoraEngine.current.unpublish(localTracks.current.audioTrack);
                    
                    console.log('local audio track unpublished');

                    dispatch(
                        updateSpaceUserWebRtcTrack({
                            userID: currentUserID,
                            audioTrack: null,
                        })
                    );
                }
            }
        } catch (error) {
            console.log(`track handing error ${error.message}`);
        }
    }

    const publishUnpublishVideoTrack = async (isEnable) => {
        try {
            if (isEnable) {
                const result = await getVideoTrack();

                if (!result) {
                    throw new Error('local video track is not available');
                }
                
                await agoraEngine.current.publish(localTracks.current.videoTrack);

                //사용자에게 알리기
                const width = localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                .width;
                const height = localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                .height;

                console.log('local video track published');

                if(videoSource === 'camera') {
                    notifyOpenCam(windowInfo.active_window, {width, height});
                } else if(videoSource === 'screen_share') {
                    notifyOpenScreenShare(windowInfo.active_window, {width, height});
                }

                dispatch(
                    updateSpaceUserWebRtcTrack({
                        userID: currentUserID,
                        videoTrack: localTracks.current.videoTrack,
                    }),
                );
            } else {
                if(localTracks.current.videoTrack) {
                    await agoraEngine.current?.unpublish(localTracks.current.videoTrack);
                    
                    console.log('local video track unpublished');

                    // cam이 꺼질때
                    dispatch(
                        updateSpaceUserWebRtcTrack({
                            userID: currentUserID,
                            videoTrack: null,
                        }),
                    );
                    
                }
            }
        } catch (error) {
            console.log(`track handing error ${error.message}`);
        }
    }


    return <div id="WebRTC" className={'VideoNone'} ref={ref}></div>;
};

export default React.memo(WebRTC);
