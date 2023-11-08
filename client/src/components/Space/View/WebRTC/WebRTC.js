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
    updateSpaceUserWebRtcID,
    updateSpaceUserWebRtcSession,
    updateSpaceLocalDevice,
    setAgoraConnectionStatus
} from '../../../../actions';
import * as logger from '../../../../utils/logger';
import { getDevicesList } from '../../../../utils/getDevicesList';

const WebRTC = props => {
    const { currentUserID, isScreenShare, isSendAudio, isPlaySound, onStartScreenShare, screenStream } =
        props;
    const space = useSelector(state => state.space);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const spaceAgoraUsers = useSelector(state => state.space.agora.users);
    const isStreamingAvailable = useSelector(state => space.status.is_streaming_available);
    const isAgoraConnected = useSelector(state => state.space.status.is_agora_connected);
    const selectedCamID = useSelector(state => state.space.local_device.selected_cam);
    const selectedMicID = useSelector(state => state.space.local_device.selected_mic);
    const isSendVideo = useSelector(state => state.space.local_device.is_camera);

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

    const audioTrackConfig = {
        AEC: true, // Enable acoustic echo cancellation, which is enabled by default.
        AGC: true, // Enable automatic gain control, which is enabled by default.
        ANS: true, // Enable automatic noise suppression, which is enabled by default.
    };

    React.useEffect(() => {
        async function fetchData() {
            console.log('initializing WebRTC');

            //아고라 초기화
            await initWebRTC();
            const devicesList = await getDevicesList();

            //로컬 디바이스 목록 가져오기
            dispatch(updateSpaceLocalDevice({ deviceType: 'cam', data: devicesList.camList }));
            dispatch(updateSpaceLocalDevice({ deviceType: 'mic', data: devicesList.micList }));

            // mic 선택 초기화
            dispatch(
                setSpaceSelectedDeviceID({
                    deviceType: 'mic',
                    data: { deviceId: devicesList.micList[0].deviceId }
                }),
            );
            //cam mic 선택 초기화
            dispatch(
                setSpaceSelectedDeviceID({
                    deviceType: 'cam',
                    data: { deviceId: devicesList.camList[0].deviceId }
                }),
            );
        }

        fetchData();

        return () => {
            handleLeave();

            if (process.env.REACT_APP_AGORA_CLOUD_PROXY === 'cloudProxy') {
                if(agoraEngine.current) {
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
            fetchAgoraConnection();
        } else {
            //스트리밍 종료
            handleLeave();
        }
    }, [isStreamingAvailable]);

    React.useEffect(() => {
    }, [space.agora.agora_appid]);

    React.useEffect(() => {
        /*
        if (spaceAgoraUsers === undefined || trackHistory === undefined || userSessionInfo === undefined)
            return;

        console.log(`AGORA USER UPDATED trackHistory: ${JSON.stringify(trackHistory)}`);
        let historyList = trackHistory;
        let isChange = false;
        for (let userID of Object.keys(spaceAgoraUsers)) {
            if (trackHistory[userID] && trackHistory[userID].length > 1) {
                let trackList = trackHistory[userID];
                for (let idx = 0; idx < trackList.length - 1; idx++) {
                    let track = Object.values(trackList[idx]);
                    if (track[0].videoTrack) {
                        track[0].videoTrack.stop();
                        track[0].videoTrack.close();
                        isChange = true;
                    }
                    if (track[0].audioTrack) {
                        track[0].audioTrack.stop();
                        isChange = true;
                    }
                }
                historyList[userID] = [trackList[trackList.length - 1]];
            }
        }
        if (isChange)
            setTrackHistory(prev => {
                return { ...prev, ...historyList };
            });
            */
    }, [trackHistory]);

    React.useEffect(() => {
        /*
        try {
            let users = agoraUsers.current ? agoraUsers.current : {};
            let key = Object.keys(userSessionInfo)[0];
            for (let key of Object.keys(users)) {
                if (users[key] === userSessionInfo[key]) {
                    delete users[key];
                }
            }
            users = {
                ...users,
                [key]: {
                    ...users[key],
                    ...userSessionInfo[key],
                },
            };
            agoraUsers.current = users;

            if (spaceAgoraUsers === undefined) return;

            console.log(`AGORA USER UPDATED userSessionInfo`);
            for (let key of Object.keys(spaceAgoraUsers)) {
                if (
                    userSessionInfo[spaceAgoraUsers[key].uid] &&
                    (userSessionInfo[spaceAgoraUsers[key].uid].videoTrack ||
                        userSessionInfo[spaceAgoraUsers[key].uid].videoTrack === null)
                ) {
                    dispatch(
                        updateSpaceUserWebRtcSession({
                            [key]: {
                                videoTrack: userSessionInfo[spaceAgoraUsers[key].uid].videoTrack,
                                videoLabel: userSessionInfo[spaceAgoraUsers[key].uid].videoLabel,
                            },
                        }),
                    );
                }
            }
        } catch (e) {
            console.log(e);
        }
        */
    }, [userSessionInfo]);

    React.useEffect(() => {
        /*
        console.log(`AGORA USER UPDATED spaceAgoraUsers: ${JSON.stringify(spaceAgoraUsers)}`);

        if (
            spaceAgoraUsers === undefined ||
            trackHistory === undefined ||
            Object.keys(userSessionInfo).length === 0
        )
            return;

        for (let userID of Object.keys(spaceAgoraUsers)) {
            let uid = String(spaceAgoraUsers[userID].uid);
            if (!userSessionInfo[uid]) continue;
            if (trackHistory[userID]) {
                if (trackHistory[userID].find(el => Object.keys(el).includes(uid))) continue;
                setTrackHistory(prev => {
                    return {
                        ...prev,
                        [userID]: [...trackHistory[userID], { [uid]: userSessionInfo[uid] }],
                    };
                });
            } else {
                setTrackHistory(prev => {
                    return { ...prev, [userID]: [{ [uid]: userSessionInfo[uid] }] };
                });
            }
        }
        */
    }, [spaceAgoraUsers, userSessionInfo]);

    React.useEffect(() => {
        //마이크 송출 핸들링
        if (isAgoraConnected) {
            async function fetchAudioData() {
                await publishUnpublishAudioTrack(!isSendAudio);
            }
            fetchAudioData();
        } else {
            console.log('agora is not connected yet');
        }

    }, [isSendAudio, isAgoraConnected]);

    React.useEffect(()=> {
        /*
        //비디오 송출 핸들링
        if(!isSendVideo && spaceAgoraUsers && spaceAgoraUsers[currentUserID]?.uid){
            dispatch(
                updateSpaceUserWebRtcSession({
                    [currentUserID]: {
                        ...userSessionInfo[spaceAgoraUsers[currentUserID].uid],
                        videoLabel: null,
                    },
                }))
        }
        */
    },[isSendVideo])

    React.useEffect(() => {
        if(!isAgoraConnected) return;
        //사용자 오디오 소스 변경 적용
        if (localTracks.current.audioTrack && selectedMicID) {
            localTracks.current.audioTrack.setDevice(selectedMicID);
        }
    }, [selectedMicID, isAgoraConnected]);

    React.useEffect(() => {
        if(!isAgoraConnected) return;
        //사용자 비디오 소스 변경 적용
        // if (localTracks.current.videoTrack && selectedCamID) {
        //     localTracks.current.videoTrack.setDevice(selectedCamID);
        // }
    }, [selectedCamID, isAgoraConnected]);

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
    }, [isSendVideo, selectedCamID]);

    React.useEffect(() => {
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
    }, [isScreenShare, screenStream]);

    React.useEffect(() => {
        async function fetchData() {
            const contents = space.contents.filter(
                element =>
                    element.info.type === types.SCREEN_SHARE_TOOL ||
                    element.info.type === types.AR_CAM_TOOL,
            );
            const localContent = contents.find(element => element.open_by.id === currentUserID);
            if (!localContent) {
                onStartScreenShare(false);
                // onStopCam()
                if (
                    localTracks.current &&
                    localTracks.current.videoTrack &&
                    userSessionInfo[agoraUid.current] &&
                    userSessionInfo[agoraUid.current].videoTrack
                ) {
                    await agoraEngine.current.unpublish(localTracks.current.videoTrack);
                    localTracks.current.videoTrack.close();
                    setUserSessionInfo({
                        [agoraUid.current]: { videoTrack: null },
                    });
                }
            }
        }
        fetchData();
    }, [space && space.contents]);

    //make a function that handles agora leave and stop streaming and release devices
    const handleLeave = () => {
        //로컬 트랙 정리
        if (localTracks.current.audioTrack && !localTracks.current.audioTrack._isClosed) {
            localTracks.current.audioTrack.stop();
            // localTracks.current.audioTrack.close();
        }

        if (localTracks.current.videoTrack && !localTracks.current.videoTrack._isClosed) {
            localTracks.current.videoTrack.stop();
            // localTracks.current.videoTrack.close();
        }

        //아고라 정리
        if (userSessionInfo) {
            for (let key of Object.keys(userSessionInfo)) {
                if (userSessionInfo[key].audioTrack) userSessionInfo[key].audioTrack.stop();
            }
        }
        agoraEngine.current.leave();


        dispatch(setAgoraConnectionStatus(false));

        console.log('streaming and agora channel leave completed');
        notifyAgoraLeft();
    };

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
        const devicesList = await getDevicesList('cam');
        dispatch(updateSpaceLocalDevice({ deviceType: 'cam', data: devicesList.camList }));

        if (!localTracks.current.videoTrack) return;
        // When plugging in a device, switch to a device that is newly plugged in.
        if (changedDevice.state === 'ACTIVE') {
            localTracks.current.videoTrack?.setDevice(changedDevice.device.deviceId);
            // Switch to an existing device when the current device is unplugged.
        } else if (changedDevice.device.label === localTracks.current.videoTrack.getTrackLabel()) {
            const oldCameras = await AgoraRTC.getCameras();
            oldCameras[0] && localTracks.current.videoTrack?.setDevice(oldCameras[0].deviceId);
        }

        logger.debug(`CameraChanged to ${changedDevice.state}`, true);
    };

    AgoraRTC.onPlaybackDeviceChanged = info => {
        console.log('speaker changed!', info.state, info.device);

        logger.debug(`PlaybackDeviceChanged to ${info.state}`, true);
    };

    const getAudio = async () => {
        if (localTracks.current.audioTrack) {
            localTracks.current.audioTrack.stop();
        }
        localTracks.current.audioTrack = await AgoraRTC.createMicrophoneAudioTrack(
            audioTrackConfig,
        );
    };

    const openScreen = async () => {
        try {
            return await navigator.mediaDevices.getDisplayMedia({ video: true });
        } catch (error) {
            console.error('Error accessing screen:', error);
            return null;
        }
    };

    const initWebRTC = async () => {
        try {
            agoraEngine.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

            // Enable dual-stream mode.
            agoraEngine.current.enableDualStream();

            if (process.env.REACT_APP_AGORA_CLOUD_PROXY === 'cloudProxy') {
                agoraEngine.current.startProxyServer(3);
                agoraEngine.current.on('is-using-cloud-proxy', isUsingProxy => {
                    if (isUsingProxy === true) {
                        console.log('Cloud proxy service activated');
                    } else {
                        console.log('Proxy service failed');
                    }
                });
            }

            dispatch(setAgoraConnectionStatus(false));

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

            agoraEngine.current.on('network-quality', quality => {
                if (quality.uplinkNetworkQuality > 2 || quality.downlinkNetworkQuality > 2) {
                    logger.debug(
                        `bad network-quality(excellent *1<---->5* poor) up:${quality.uplinkNetworkQuality}-down${quality.downlinkNetworkQuality}`,
                        true,
                    );
                }
            });

            agoraEngine.current.on('user-published', async (user, mediaType) => {
                await agoraEngine.current.subscribe(user, mediaType);
                logger.debug(`user-published ${mediaType} success`, true);
                if (mediaType === 'video') {
                    setUserSessionInfo({
                        [user.uid]: { videoTrack: user.videoTrack },
                    });

                    // set low video mode when target user's network is not good
                    agoraEngine.current.setStreamFallbackOption(user.uid, 1);
                }

                if (mediaType === 'audio') {
                    if (user.audioTrack) {
                        if (space.local_device.speaker) {
                            user.audioTrack.play();
                        } else {
                            user.audioTrack.stop();
                        }
                        setUserSessionInfo({
                            [user.uid]: { audioTrack: user.audioTrack },
                        });
                    }
                }

                agoraEngine.current.on('user-unpublished', async (user, mediaType) => {
                    logger.debug(`user-unpublished ${mediaType} success`, true);

                    if (mediaType === 'audio') {
                        if (user.audioTrack) {
                            await agoraEngine.current.unsubscribe(user, mediaType);
                        }
                        setUserSessionInfo({
                            [user.uid]: { audioTrack: null },
                        });
                    }

                    if (mediaType === 'video') {
                        if (user.videoTrack) {
                            await agoraEngine.current.unsubscribe(user, mediaType);
                        }
                        setUserSessionInfo({
                            [user.uid]: { videoTrack: null },
                        });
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

            // //오디오 트랙 생성
            // await getAudio();

            // // mic초기화 할 때 mic label 정보 저장
            // dispatch(
            //     setSpaceSelectedDeviceID({
            //         deviceType: 'mic',
            //         data: { deviceId: localTracks.current.audioTrack._ID },
            //     }),
            // );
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
                if (!localTracks.current.audioTrack) {
                    await getAudio();
                }
                await agoraEngine.current.publish(localTracks.current.audioTrack);
            } else {
                await agoraEngine.current.unpublish(localTracks.current.audioTrack);
            }

            setUserSessionInfo({
                [agoraUid.current]: { audioTrack: localTracks.current.audioTrack },
            });

            logger.debug(`audio track ${isEnable ? 'enabled' : 'disabled'}`);
        } catch (error) {
            console.log(`track handing error ${error.message}`);
        }
    }

    const publishUnpublishVideoTrack = async (isEnable) => {
        try {
            if (isEnable) {
                if (localTracks.current.videoTrack) {
                    await agoraEngine.current.publish(localTracks.current.videoTrack);
                }
            } else {
                await agoraEngine.current?.unpublish(localTracks.current.videoTrack);
            }
    
            setUserSessionInfo({
                [agoraUid.current]: { videoTrack: localTracks.current.videoTrack },
            });
    
            logger.debug(`video track ${isEnable ? 'enabled' : 'disabled'}`);
        } catch (error) {
            console.log(`track handing error ${error.message}`);
        }
    }


    return <div id="WebRTC" className={'VideoNone'} ref={ref}></div>;
};

export default React.memo(WebRTC);
