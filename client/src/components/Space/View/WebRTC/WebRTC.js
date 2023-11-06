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
    socketDisconnect,
    notifyAgoraLeft,
} from '../../socket';
import { createBrowserHistory } from 'history';
import {
    setSpaceLocalDevice,
    updateSpaceAgoraUser,
    updateSpaceLocalDevice,
} from '../../../../actions';
import * as logger from '../../../../utils/logger';
import { getDevicesList } from '../../../../utils/getDevicesList';

const WebRTC = props => {
    const {
        currentUserID,
        isScreenShare,
        isComponentReset,
        isMute,
        isSound,
        onStartScreenShare,
        screenStream
    } = props;
    const space = useSelector(state => state.space);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const storeAgoraUser = useSelector(state => state.space.agora.users);
    const selectedCam = useSelector(state => state.space.local_device.selected_cam);
    const selectedMicId = useSelector(state => state.space.local_device.selected_mic.deviceId);
    const isCam = useSelector(state=> state.space.local_device.is_camera);

    const history = createBrowserHistory();
    const dispatch = useDispatch();
    const localTracks = React.useRef({
        audioTrack: null,
        videoTrack: null,
    });
    const agoraEngine = React.useRef();
    const ref = React.useRef();
    const agoraUid = React.useRef();
    const agoraUsers = React.useRef({});
    const videoTrack = React.useRef({});
    const [agoraUser, setAgoraUser] = React.useState({});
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
        AEC: true,  // Enable acoustic echo cancellation, which is enabled by default.
        AGC: true,  // Enable automatic gain control, which is enabled by default.
        ANS: true,  // Enable automatic noise suppression, which is enabled by default.
    };

    React.useEffect(() => {
        async function fetchData() {
            const devicesList = await getDevicesList();

            dispatch(updateSpaceLocalDevice({ deviceType: 'cam', data: devicesList.camList }));
            dispatch(updateSpaceLocalDevice({ deviceType: 'mic', data: devicesList.micList }));
        }
        fetchData();
        
        return () => {
            handleLeave();
        }
    }, []);

    React.useEffect(async () => {
        if (localTracks.current.audioTrack && selectedMicId) {
            localTracks.current.audioTrack.setDevice(selectedMicId);
        }
    }, [selectedMicId]);

    // React.useEffect(()=> {
    //     if(!isCam && storeAgoraUser && storeAgoraUser[currentUserID]?.uid){
    //         dispatch(
    //             updateSpaceAgoraUser({
    //                 [currentUserID]: {
    //                     ...agoraUser[storeAgoraUser[currentUserID].uid],
    //                     videoLabel: null,
    //                 },
    //             }))
    //     }

    // },[isCam])

    React.useEffect(async () => {
        try {
            let users = agoraUsers.current ? agoraUsers.current : {};
            let key = Object.keys(agoraUser)[0];
            for (let key of Object.keys(users)) {
                if (users[key] === agoraUser[key]) {
                    delete users[key];
                }
            }
            users = {
                ...users,
                [key]: {
                    ...users[key],
                    ...agoraUser[key],
                },
            };
            agoraUsers.current = users;

            if (storeAgoraUser === undefined) return;
            for (let key of Object.keys(storeAgoraUser)) {
                if (
                    agoraUser[storeAgoraUser[key].uid] &&
                    (agoraUser[storeAgoraUser[key].uid].videoTrack ||
                        agoraUser[storeAgoraUser[key].uid].videoTrack === null)
                ) {
                    dispatch(
                        updateSpaceAgoraUser({
                            [key]: {
                                videoTrack: agoraUser[storeAgoraUser[key].uid].videoTrack,
                                videoLabel: agoraUser[storeAgoraUser[key].uid].videoLabel,
                            },
                        }),
                    );
                }
            }
        } catch (e) {
            console.log(e);
        }
    }, [agoraUser]);

    React.useEffect(() => {
        if (storeAgoraUser === undefined || trackHistory === undefined || agoraUser === undefined)
            return;
        let historyList = trackHistory;
        let isChange = false;
        for (let userID of Object.keys(storeAgoraUser)) {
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
    }, [trackHistory]);

    React.useEffect(() => {
        if (
            storeAgoraUser === undefined ||
            trackHistory === undefined ||
            Object.keys(agoraUser).length === 0
        )
            return;

        for (let userID of Object.keys(storeAgoraUser)) {
            let uid = String(storeAgoraUser[userID].uid);
            if (!agoraUser[uid]) continue;
            if (trackHistory[userID]) {
                if (trackHistory[userID].find(el => Object.keys(el).includes(uid))) continue;
                setTrackHistory(prev => {
                    return {
                        ...prev,
                        [userID]: [...trackHistory[userID], { [uid]: agoraUser[uid] }],
                    };
                });
            } else {
                setTrackHistory(prev => {
                    return { ...prev, [userID]: [{ [uid]: agoraUser[uid] }] };
                });
            }
        }
    }, [storeAgoraUser, agoraUser]);

    React.useEffect(async () => {
        await initWebRTC();
        await joinWebRTC();
    }, []);

    React.useEffect(async () => {
        // try {
        //     if (isComponentReset) {
        //         if (localTracks.current.audioTrack) {
        //             localTracks.current.audioTrack.stop();
        //             localTracks.current.audioTrack.close();
        //         }

        //         if (localTracks.current.videoTrack) {
        //             localTracks.current.videoTrack.stop();
        //             localTracks.current.videoTrack.close();
        //         }

        //         if (agoraUser && Object.keys(agoraUser).length > 0)
        //             for (let key of Object.keys(agoraUser)) {
        //                 if (!agoraUser[key].audioTrack) continue;
        //                 agoraUser[key].audioTrack.stop();
        //             }
        //         console.log('user left agora space!');

        //         await agoraEngine.current.leave();
        //         if (process.env.REACT_APP_AGORA_CLOUD_PROXY === 'cloudProxy') {
        //             agoraEngine.current.stopProxyServer();
        //         }
        //         notifyAgoraLeft();
        //     }
        // } catch (e) {
        //     console.log(e);
        // }
    }, [isComponentReset]);

    React.useEffect(async () => {
        // try {
        //     console.log(`HISTORY user left agora space!! : ${history.action}`);
        //     return history.listen(async location => {
        //         if (history.action === 'PUSH' || history.action === 'POP') {
        //             socketDisconnect();

        //             if (localTracks.current.audioTrack) {
        //                 localTracks.current.audioTrack.stop();
        //             }

        //             if (agoraUser) {
        //                 for (let key of Object.keys(agoraUser)) {
        //                     if (agoraUser[key].audioTrack) agoraUser[key].audioTrack.stop();
        //                 }
        //             }
        //             console.log('user left agora space!!');
        //             await agoraEngine.current.leave();

        //             if (process.env.REACT_APP_AGORA_CLOUD_PROXY === 'cloudProxy') {
        //                 agoraEngine.current.stopProxyServer();
        //             }

        //             notifyAgoraLeft();
        //         }
        //     });
        // } catch (e) {
        //     console.log(e);
        // }
    }, [history]);

    //make a function that handles agora leave and stop streaming and release devices
    const handleLeave = () => {
        //로컬 트랙 정리
        if (localTracks.current.audioTrack) {
            localTracks.current.audioTrack.stop();
            localTracks.current.audioTrack.close();
        }

        if (localTracks.current.videoTrack) {
            localTracks.current.videoTrack.stop();
            localTracks.current.videoTrack.close();
        }

        //아고라 정리
        if (agoraUser) {
            for (let key of Object.keys(agoraUser)) {
                if (agoraUser[key].audioTrack) agoraUser[key].audioTrack.stop();
            }
        }
        agoraEngine.current.leave();

        if (process.env.REACT_APP_AGORA_CLOUD_PROXY === 'cloudProxy') {
            agoraEngine.current.stopProxyServer();
        }

        console.log('streaming and agora leave completed');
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
        localTracks.current.audioTrack = await AgoraRTC.createMicrophoneAudioTrack(audioTrackConfig);
    };

    React.useEffect(async () => {
        if (!agoraUsers || !agoraUsers.current) return;
        for (let key of Object.keys(agoraUsers.current)) {
            if (!agoraUsers.current[key].audioTrack) continue;
            if (isSound) {
                agoraUsers.current[key].audioTrack.play();
            } else {
                agoraUsers.current[key].audioTrack.stop();
            }
        }
    }, [isSound]);

    React.useEffect(async () => {
        if (!localTracks || !localTracks.current || !agoraEngine.current._channelName) return;
        if (isMute) {
            await agoraEngine.current.unpublish(localTracks.current.audioTrack);
            // localTracks.current.audioTrack.setEnabled(false);
            logger.debug(`user requested to mute`, true);
        } else {
            if (!localTracks.current.audioTrack) await getAudio();
            await agoraEngine.current.publish(localTracks.current.audioTrack);
            // localTracks.current.audioTrack.setEnabled(true);
            logger.debug(`user requested to unmute`, true);
        }
    }, [isMute]);

    React.useEffect(()=>{
        const handleCamera = async() => {
            if(!storeAgoraUser) return;
            let videoLabel;
            const uid = agoraUid.current;
            if(isCam){
            
                    if (localTracks.current?.videoTrack) {
                        localTracks.current.videoTrack.close();
                        localTracks.current.videoTrack.stop();
                        await agoraEngine.current?.unpublish(localTracks.current.videoTrack);
                    }
    
                    const constraints = (window.constraints = {
                        audio: true,
                        video: { deviceId: selectedCam.deviceId },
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
                                ...videoTrackConfig
                            });
    
                            // 처음 선택된 cam device label 정보 초기화
                            if (!selectedCam.label) {
                                dispatch(
                                    setSpaceLocalDevice({
                                        deviceType: 'cam',
                                        data: { label: videoTracks[0].label },
                                    }),
                                );
                            }
                        })
                        .catch(function (error) {
                            console.log(error);
                        });
    
                    // localTracks.current.videoTrack = await AgoraRTC.createCameraVideoTrack(videoTrackConfig);
                    await agoraEngine.current?.publish(localTracks.current.videoTrack);
                    setAgoraUser({
                        [uid]: {
                            videoTrack: localTracks.current.videoTrack,
                            videoLabel: videoLabel,
                        },
                    });
    
                    // 사용자가 이미 cam을 연 상태에서 다른 cam device를 선택하면
                    // videoTrack만 바꿔주고 openCam은 하지 않는다.
                    if (storeAgoraUser[currentUserID]?.videoTrack && storeAgoraUser[currentUserID]?.videoLabel) return;
                    if(!localTracks.current.videoTrack._originMediaStreamTrack) return
                    notifyOpenCam(windowInfo.active_window, {
                        width: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                            .width,
                        height: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                            .height,
                    });
                
            } else {
                // cam이 꺼질때 
                if(storeAgoraUser[currentUserID]?.uid){
                    dispatch(
                        updateSpaceAgoraUser({
                            [currentUserID]: {
                                // ...agoraUser[storeAgoraUser[currentUserID].uid],
                                videoTrack:null,
                                videoLabel: null,
                            },
                        }))
                }
            }
        }

        handleCamera()
    },[isCam, selectedCam])

    React.useEffect(async () => {
        try {
            if (isScreenShare && screenStream) {
                const uid = agoraUid.current;
// FIXME: 
                if(storeAgoraUser[currentUserID] && storeAgoraUser[currentUserID]?.videoLabel ){
                    dispatch(
                        updateSpaceAgoraUser({
                            [currentUserID]: {
                                videoTrack: agoraUser[storeAgoraUser[currentUserID].uid].videoTrack,
                                videoLabel: null,
                            },
                        }))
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
                            ...videoTrackConfig
                        });
                        await agoraEngine.current?.publish(localTracks.current.videoTrack);
                        setAgoraUser({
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
    }, [isScreenShare, screenStream]);

    React.useEffect(async () => {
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
                agoraUser[agoraUid.current] &&
                agoraUser[agoraUid.current].videoTrack
            ) {
                await agoraEngine.current.unpublish(localTracks.current.videoTrack);
                localTracks.current.videoTrack.close();
                setAgoraUser({
                    [agoraUid.current]: { videoTrack: null },
                });
            }
        }
    }, [space && space.contents]);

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
                    if (isUsingProxy == true) {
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
                    setAgoraUser({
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
                        setAgoraUser({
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
                        setAgoraUser({
                            [user.uid]: { audioTrack: null },
                        });
                    }

                    if (mediaType === 'video') {
                        if (user.videoTrack) {
                            await agoraEngine.current.unsubscribe(user, mediaType);
                        }
                        setAgoraUser({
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

    const joinWebRTC = async () => {
        try {
            const agoraAppid = decrypt(space.agora.agora_appid);
            const agoraChannelName = space.agora.agora_channel_name;
            const token = space.agora.token;
            const uid = null;

            await getAudio();

            // mic초기화 할 때 mic label 정보 저장
            dispatch(
                setSpaceLocalDevice({
                    deviceType: 'mic',
                    data: { label: localTracks.current.audioTrack._deviceName },
                }),
            );
            const agora = await agoraEngine.current.join(agoraAppid, agoraChannelName, token, uid);
            notifyAgoraJoin({
                [currentUserID]: {
                    uid: agora,
                },
            });
            agoraUid.current = agora;

            await agoraEngine.current.publish(localTracks.current.audioTrack);
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.error(e.message);
            }
        }
    };

    return <div id="WebRTC" className={'VideoNone'} ref={ref}></div>;
};
export default WebRTC;
