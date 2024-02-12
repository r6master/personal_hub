import * as React from 'react';
import '../../Style/Spaces.css';
import { useSelector, useDispatch } from 'react-redux';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { decrypt } from '../../../../utils/cipher';
import {
    notifyOpenScreenShare,
    notifyOpenCam,
    notifyAgoraJoin,
    notifyAgoraLeft,
    notifyCloseContent,
    notifyActivateContent,
} from '../../socket';
import {
    setSpaceSelectedDeviceID,
    updateSpaceUserWebRtcTrack,
    updateSpaceLocalDevice,
    setAgoraConnectionStatus,
    setVideoSource,
    updateSpaceUserMute,
    updateSpaceUserVolume,
    setSpaceActivatedContent,
    setIsMirrorMode,
    updateSpacePlaySound,
} from '../../../../actions';
import { findWindowContentIndex } from '../../../../utils/getWindowInfo';
import * as logger from '../../../../utils/logger';
import { getDevicesList } from '../../../../utils/getDevicesList';
// import { store } from '../../../..';

const WebRTC = props => {
    const { currentUserID, isMute, isPlaySound, screenShareTrack, isAccountRedundancy } = props;
    const spaceAgora = useSelector(state => state.space.agora);
    const spaceLocalMic = useSelector(state => state.space.local_device.mic);
    const spaceLocalCam = useSelector(state => state.space.local_device.cam);
    const spaceContents = useSelector(state => state.space.contents);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const webRtcSessions = useSelector(state => state.space.webrtc_sessions);
    const spaceUsers = useSelector(state => state.space.attendees);
    const isStreamingAvailable = useSelector(state => state.space.status.is_streaming_available);
    const isAgoraConnected = useSelector(state => state.space.status.is_agora_connected);
    const selectedCamID = useSelector(state => state.space.local_device.selected_cam);
    const selectedMicID = useSelector(state => state.space.local_device.selected_mic);
    const videoSource = useSelector(state => state.space.local_device.video_source);
    const space = useSelector(state => state.space);
 
    const dispatch = useDispatch();
    const localTracks = React.useRef({
        audio_track: null,
        video_track: null,
    });
    const webRtcSessionsRef = React.useRef(webRtcSessions);
    const agoraEngine = React.useRef();
    const ref = React.useRef();

// event handler에서 state를 hydrate해주기 위해 useRef를 사용해야 함
    const isPlaySoundRef = React.useRef();
    const attendeesStatus =React.useRef();

    const disconnectTimerId = React.useRef(null);
    const videoTrackConfig = {
        width: { max: 1920, min: 960 },
        // Specify a value range and an ideal value
        height: { max: 1080, min: 720 },
        frameRate: { max: 30, min: 10 },
        bitrateMin: 800,
        bitrateMax: 3000,
        optimizationMode: 'detail',
    };

    const camOption = {
        audio: true,
    };

    const audioTrackConfig = {
        AEC: true, // Enable acoustic echo cancellation, which is enabled by default.
        AGC: true, // Enable automatic gain control, which is enabled by default.
        ANS: true, // Enable automatic noise suppression, which is enabled by default.
    };

    const AUTO_QUIT_STREAMING_TIME = 1000 * 60 * 5; //5분

    React.useEffect(() => {
        isPlaySoundRef.current = isPlaySound;
    }, [isPlaySound]);
    React.useEffect(() => {
        attendeesStatus.current = space.attendees_status;
    }, [space]);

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
            if (devicesList.micList.length > 0) {
                dispatch(
                    setSpaceSelectedDeviceID({
                        deviceType: 'mic',
                        data: { deviceId: devicesList.micList[0].deviceId },
                    }),
                );
            }

            //cam mic 선택 초기화
            if (devicesList.camList.length > 0) {
                dispatch(
                    setSpaceSelectedDeviceID({
                        deviceType: 'camera',
                        data: { deviceId: devicesList.camList[0].deviceId },
                    }),
                );
            }
        }

        fetchInitData();

        return () => {
            handleLeave();

            if (process.env.REACT_APP_AGORA_CLOUD_PROXY === 'cloudProxy') {
                if (agoraEngine.current) {
                    console.log('turning off proxy server');
                    agoraEngine.current.stopProxyServer();
                }
            }
        };
    }, []);

    // 현재의 webRtcSessions 값을 webRtcSessionsRef에 저장
    React.useEffect(() => {
        if (Object.keys(webRtcSessions)?.length === 0) return;
        webRtcSessionsRef.current = webRtcSessions;
    }, [webRtcSessions]);

    React.useEffect(() => {
        if (isAccountRedundancy) {
            //중복 계정 접속 감지
            console.log('account redundancy detected, disconnect webrtc channel');
            handleLeave();
        }
    }, [isAccountRedundancy]);

    React.useEffect(() => {
        //적응적 스트리밍 연결
        console.log(`STERAMING AVAILABLITY STATUS ${isStreamingAvailable}`);

        if (isStreamingAvailable) {
            //스트리밍 연결
            if (!spaceAgora.agora_appid) return;

            async function fetchAgoraConnection() {
                //아고라 스트리밍 연결
                console.log('joinning WebRTC channel');
                await joinWebRtcChannel();
            }

            if (!isAgoraConnected) {
                fetchAgoraConnection();
            }

            // 나갔던 유저가 다시 들어오면 기존의 setTimeout 제거
            if (disconnectTimerId.current) {
                clearTimeout(disconnectTimerId.current);
                disconnectTimerId.current = null;
            }
        } else {
            //아고라 연결이 되어있고, 동참했던 유저들이 나가면서 스트리밍 불가 상태이면 5분후 스트리밍 종료
            if (agoraEngine.current._appId) {
                console.log(
                    'no one left in the streaming channel, wait 5mins to decide leave agora channel',
                );

                disconnectTimerId.current = setTimeout(() => {
                    //여전히 스트리밍 참여자가 없는지 확인
                    if (!isStreamingAvailable) {
                        console.log(
                            'streaming has not been available for 5mins, leave agora channel',
                        );
                        handleLeave();

                        // stream content가 없다면 메시지를 띄우지 않는다
                        if (!localTracks.current.video_track) return;
                        alert(`There is not enough people to stream, streaming content is closed`);
                        localTracks.current.video_track = null;
                    }
                    // }, 5000);
                }, AUTO_QUIT_STREAMING_TIME);
            }
        }
    }, [isStreamingAvailable]);

    React.useEffect(() => {
        //오디오 송출 핸들링
        if (isAgoraConnected) {
            async function fetchAudioData() {
                console.log(`audio published updated`);
                await publishUnpublishAudioTrack(true);
            }
            fetchAudioData();
        } else {
            console.log('agora is not connected yet');
        }
    }, [isAgoraConnected]);

    React.useEffect(() => {
        //publish video track when isSendVideo is true and isaooraconnected is true
        //unpublish video track when isSendVideo is false and isaooraconnected is true
        if (isAgoraConnected) {
            async function fetchVideoData() {
                console.log(`videoSource updated : ${videoSource}`);

                if (videoSource === 'camera') {
                    await publishUnpublishVideoTrack(true);
                } else if (videoSource === 'screen_share' && screenShareTrack) {
                    //화면공유의 경우 사파리는 팝업창을 버튼 핸들러에서띄워야 하기때문에 별도로직으로 뺌
                    if (localTracks.current.video_track !== screenShareTrack) {
                        //기존에 화면공유 트랙이 존재하면 언퍼블리쉬
                        await publishUnpublishVideoTrack(false);
                        console.log('unpublish existing screen share track');
                    }

                    await publishUnpublishVideoTrack(true);
                } else {
                    await publishUnpublishVideoTrack(false);
                    closeStreamingContent();
                }
            }
            fetchVideoData();
        } else {
            console.log('agora is not connected yet');
            if (!isStreamingAvailable && videoSource) {
                dispatch(setVideoSource(null));
                alert('you are the only one in the space, can not streaming');
            }
        }
    }, [isAgoraConnected, videoSource]);

    React.useEffect(() => {
        console.log(`screenShareStream updated : ${screenShareTrack}`);
        if (!screenShareTrack) {
            publishUnpublishVideoTrack(false);
        }
    }, [screenShareTrack]);

    React.useEffect(() => {
        async function fetchNewAudioTrack() {
            await publishUnpublishAudioTrack(true);
        }

        if (!isAgoraConnected || !selectedCamID || !localTracks.current.audio_track) return;

        // cam id가 기존 cam id와 다른경우라면 카메라 소스가 변경되었다고 판단
        const selectedMic = spaceLocalMic.filter(mic => mic.deviceId === selectedMicID);
        if (selectedMic.length > 0) {
            //변경된 비디오 소스와 기존 스트리밍 트랙의 비디오 비교
            if (
                selectedMic[0].label !==
                localTracks.current.audio_track._originMediaStreamTrack?.label
            ) {
                console.log('audio source changed');
                //비디오 소스 변경 핸들링
                fetchNewAudioTrack();
            }
        }
    }, [selectedMicID, isAgoraConnected]);

    React.useEffect(() => {
        async function fetchNewVideoTrack() {
            await publishUnpublishVideoTrack(true, true);
        }

        if (!isAgoraConnected || !selectedCamID || !localTracks.current.video_track) return;

        // cam id가 기존 cam id와 다른경우라면 카메라 소스가 변경되었다고 판단
        const selectedCam = spaceLocalCam.filter(cam => cam.deviceId === selectedCamID);
        if (selectedCam.length > 0) {
            //변경된 비디오 소스와 기존 스트리밍 트랙의 비디오 비교
            if (
                selectedCam[0].label !==
                localTracks.current.video_track._originMediaStreamTrack?.label
            ) {
                console.log('video source changed');
                //비디오 소스 변경 핸들링
                fetchNewVideoTrack();
            }
        }
    }, [selectedCamID, isAgoraConnected]);

    React.useEffect(() => {
        //상태 업데이트
        dispatch(updateSpacePlaySound(isPlaySound));

        //사운드 트랙 재생 핸들링
        Object.keys(webRtcSessions).forEach(userId => {
            if (userId === currentUserID) return;
            if (isPlaySound) {
                webRtcSessions[userId].audio_track?.play();
            } else {
                webRtcSessions[userId].audio_track?.stop();
            }
        });
    }, [isPlaySound]);

    React.useEffect(() => {
        if (isMute === null) return;

        //상태 업데이트
        dispatch(updateSpaceUserMute(currentUserID, isMute));

        if (localTracks.current.audio_track) {
            //로컬 트랙 뮤트 핸들링
            localTracks.current.audio_track.setEnabled(!isMute);
        }
    }, [isMute]);

    const updateMuteState = (uid, muted) => {
        //mute 상태 업데이트
        const matchedUserID = Object.keys(webRtcSessionsRef.current).filter(
            userID => webRtcSessionsRef.current[userID].uid === uid,
        );
        if (matchedUserID.length > 0) {
            dispatch(updateSpaceUserMute(matchedUserID[0], muted));
        }
    };

    const closeStreamingContent = () => {
        //만약에 로컬캠 컨텐트가 있다면 종료 처리
        const myLocalCam = spaceContents?.filter(
            content =>
                (content.info.type === 'camera' || content.info.type === 'screen_share') &&
                content.open_by.id === currentUserID,
        );

        // 로컬캠 윈도우 정보 추출
        if (myLocalCam.length > 0) {
            const targetContentID = myLocalCam[0].space_content_id;
            const windowContentIndex = findWindowContentIndex(windowInfo.contents, targetContentID);
            console.log('close cam content');

            if (windowContentIndex === -1) {
                notifyCloseContent(null, targetContentID);
            } else {
                notifyCloseContent(windowContentIndex, targetContentID);

                // content가 있는 window와 active window가 다를 때
                if (windowInfo.active_window !== windowContentIndex) {
                    notifyActivateContent(windowContentIndex, null);
                    dispatch(setSpaceActivatedContent(null, windowContentIndex));
                }
            }
        }
    };

    const handleLeave = () => {
        //로컬 트랙 정리
        publishUnpublishVideoTrack(false);
        publishUnpublishAudioTrack(false);

        //비디오 소스 null 처리
        dispatch(setVideoSource(null));

        //컨텐트 종료
        closeStreamingContent();

        //자동종료 타이머 해제
        if (disconnectTimerId.current) {
            clearTimeout(disconnectTimerId.current);
            disconnectTimerId.current = null;
        }

        agoraEngine.current.leave();

        dispatch(setAgoraConnectionStatus(false));

        console.log('streaming and agora channel leave completed');
        notifyAgoraLeft();
    };

    const handleVideoTrackStop = async () => {
        if (
            agoraEngine.current.localTracks.filter(track => track.trackMediaType === 'video')
                .length > 0
        ) {
            // localTracks.current.video_track?.stop()
            // localTracks.current.video_track.close();
            await agoraEngine.current.unpublish(localTracks.current.video_track);
            console.log('unpublished existing agora video track');
        }

        if (localTracks.current.video_track) {
            localTracks.current.video_track.stop();
            localTracks.current.video_track.close();

            console.log('video track stopped');
        } else {
            console.log('video track requested to stop but it is not playing');
        }
    };

    const handleAudioTrackStop = async () => {
        if (
            agoraEngine.current.localTracks.filter(track => track.trackMediaType === 'audio')
                .length > 0
        ) {
            await agoraEngine.current.unpublish(localTracks.current.audio_track);
            console.log('unpublished existing agora audio track');
        }

        if (localTracks.current.audio_track) {
            localTracks.current.audio_track.stop();
            localTracks.current.audio_track.close();

            console.log('audio track stopped');
        } else {
            console.log('audio track requested to stop but it is not playing');
        }
    };

    AgoraRTC.onMicrophoneChanged = async changedDevice => {
        const devicesList = await getDevicesList('mic');
        dispatch(updateSpaceLocalDevice({ deviceType: 'mic', data: devicesList.micList }));
        // When plugging in a device, switch to a device that is newly plugged in.
        if (changedDevice.state === 'ACTIVE') {
            localTracks.current.audio_track?.setDevice(changedDevice.device.deviceId);
            // Switch to an existing device when the current device is unplugged.
        } else if (changedDevice.device.label === localTracks.current.audio_track.getTrackLabel()) {
            const oldMicrophones = await AgoraRTC.getMicrophones();
            oldMicrophones[0] &&
                localTracks.current.audio_track?.setDevice(oldMicrophones[0].deviceId);
        }

        logger.debug(`MicrophoneChanged to ${changedDevice.state}`, true);
    };
    AgoraRTC.onCameraChanged = async changedDevice => {
        console.log(`camera state changed ${changedDevice.state}`);
        const devicesList = await getDevicesList('camera');
        dispatch(updateSpaceLocalDevice({ deviceType: 'camera', data: devicesList.camList }));

        //화면보호기 들어갔을때 처리
        if (changedDevice.state === 'INACTIVE') {
            // handleExit();
            closeStreamingContent();
        }
    };

    AgoraRTC.onPlaybackDeviceChanged = info => {
        console.log('speaker changed!', info.state, info.device);

        logger.debug(`PlaybackDeviceChanged to ${info.state}`, true);
    };

    const getAudioTrack = async () => {
        handleAudioTrackStop();

        localTracks.current.audio_track = await AgoraRTC.createMicrophoneAudioTrack(
            audioTrackConfig,
        );

        return localTracks.current.audio_track?._originMediaStreamTrack ? true : false;
    };

    const getVideoTrack = async () => {
        await handleVideoTrackStop();

        if (videoSource === 'camera') {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    ...camOption,
                    video: { deviceId: selectedCamID },
                });
                const videoTrack = stream.getVideoTracks()[0];

                console.log('Using video device: ' + videoTrack.label);

                localTracks.current.video_track = AgoraRTC.createCustomVideoTrack({
                    mediaStreamTrack: videoTrack,
                    ...videoTrackConfig,
                });

                videoTrack.addEventListener('ended', async () => {
                    console.log('video track-end dected');
                    await handleVideoTrackStop();
                    dispatch(setVideoSource(null));
                });

                return localTracks.current.video_track?._originMediaStreamTrack ? true : false;
            } catch (error) {
                dispatch(setVideoSource(null));
                console.log(error);
                alert(error.message);
                return null;
            }
        } else if (videoSource === 'screen_share') {
            try {
                if (!screenShareTrack) return;

                //화면공유는 헤더 버튼이벤트에서 트랙을 받아와 처리
                localTracks.current.video_track = AgoraRTC.createCustomVideoTrack({
                    mediaStreamTrack: screenShareTrack,
                    ...videoTrackConfig,
                });

                screenShareTrack.addEventListener('ended', async () => {
                    console.log('video track-end detected');
                    await handleVideoTrackStop();
                    dispatch(setVideoSource(null));
                });

                return localTracks.current.video_track?._originMediaStreamTrack ? true : false;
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

            // pc에서는 dualmode 해제 Enable dual-stream mode.
            // agoraEngine.current.enableDualStream();

            // active speaker 확인
            agoraEngine.current.enableAudioVolumeIndicator();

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

            // agoraEngine.current.on('connection-state-change', async curState => {
            //     logger.debug(`Connection state changed ${curState}`, true);
            // });
            // agoraEngine.current.on('connection-lost', async e => {
            //     logger.debug(`Connection lost ${e}`, true);
            // });
            // agoraEngine.current.on('connection-interrupted', async e => {
            //     logger.debug(`Connection interrupted ${e}`, true);
            // });
            // agoraEngine.current.on('live-streaming-warning', async warning => {
            //     logger.debug(`live-streaming-warning ${warning}`, true);
            // });
            // agoraEngine.current.on('live-streaming-error', async err => {
            //     logger.debug(`Live streaming error ${err}`, true);
            // });
            // agoraEngine.current.on('content-inspect-error', async e => {
            //     console.log('Content inspect error!!', e);
            // });
            // agoraEngine.current.on('exception', async e => {
            //     logger.debug(`exception occured ${JSON.stringify(e)}`, true);
            // });
            // agoraEngine.current.on('is-using-cloud-proxy', async isUsingProxy => {
            //     logger.debug(`using proxy ${isUsingProxy}`, true);
            // });
            // agoraEngine.current.on('user-joined', async newUser => {
            //     console.log('=====================',newUser)
            // });

            agoraEngine.current.on('user-left', async user => {
                logger.debug(`user left as ${user.uid}`, true);
            });

            agoraEngine.current.on('stream-type-changed', (uid, streamType) => {
                //특정 유저의 스트리밍 속도가 변화됨
                //0: High-bitrate, high-resolution video stream.
                //1: Low-bitrate, low-resolution video stream.
                try {
                    const matchedUserID = Object.keys(webRtcSessionsRef.current).find(
                        user => user.uid === uid,
                    );
                    let userName = uid;
                    if (matchedUserID?.length !== 0) {
                        userName =
                            spaceUsers[matchedUserID].info.first_name +
                            ' ' +
                            spaceUsers[matchedUserID].info.last_name;
                    }

                    console.log(
                        `user's stream type changed ${userName} ${
                            streamType === 0 ? 'low' : 'high'
                        }`,
                    );

                    if (streamType === 0) {
                        //high bitrate 일때
                        //고해상도만 구독
                        agoraEngine.current.setStreamFallbackOption(uid, 0);
                    } else if (streamType === 1) {
                        //low bitrate 일때
                        if (videoSource === 'camera') {
                            //캠만 저해상도 채널 구독, 화면공유는 저해상도 구독 안함
                            agoraEngine.current.setStreamFallbackOption(uid, 1);
                            console.log('subscribe low bitrate video track');
                        }
                    }
                } catch (error) {
                    console.log(error);
                }
            });

            agoraEngine.current.on('network-quality', quality => {
                if (quality.uplinkNetworkQuality > 2 || quality.downlinkNetworkQuality > 2) {
                    logger.debug(
                        `bad network-quality(excellent *1<---->5* poor) uplink status:${quality.uplinkNetworkQuality} - downlink status${quality.downlinkNetworkQuality}`,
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
                            videoTrack: user.videoTrack,
                        }),
                    );
                }

                if (mediaType === 'audio') {
                    //만약에 로컬 트랙이 아직 없으면 생성
                    let newlyPublishedUser 
                    let newlyPublishedUserMute = false
          
                    dispatch(
                        updateSpaceUserWebRtcTrack({
                            uid: user.uid,
                            audioTrack: user.audioTrack,
                        }),
                    );
                    
                    newlyPublishedUser = Object.keys(webRtcSessionsRef.current).find((userId)=> {
                        return webRtcSessionsRef.current[userId]?.uid === user.uid
                    })

                    
                    if(attendeesStatus.current[newlyPublishedUser]?.mute){
                        //스페이스 입장시 기존 있던 유저의 mute정보를 받아오기 위한 처리(처음 한번 만) 
                        newlyPublishedUserMute = attendeesStatus.current[newlyPublishedUser]?.mute
                    }

                    if(webRtcSessionsRef.current[newlyPublishedUser]?.audio_track === null){
                        newlyPublishedUserMute =false
                    }
                    console.log(newlyPublishedUser, newlyPublishedUserMute)
                    //mute 상태 업데이트
                    updateMuteState(user.uid, newlyPublishedUserMute);
                    // updateMuteState(user.uid, false);

                    //speaker disable이면 소리끄기
                    if (!isPlaySoundRef.current || newlyPublishedUserMute) {
                        // webRtcSessionsRef.current[matchedUserID].audio_track.stop()
                        user.audioTrack.stop();
                    } else {
                        user.audioTrack.play();
                    }
                }

                agoraEngine.current.on('user-unpublished', async (user, mediaType) => {
                    logger.debug(`user(${user.uid}) unpublished ${mediaType} success`, true);

                    if (mediaType === 'audio') {
                        // audioTrack 중지 신호 중복 방지
                        if (user.audioTrack) {
                            await agoraEngine.current.unsubscribe(user, mediaType);
                        }

                        //세션정보 업데이트
                        dispatch(
                            updateSpaceUserWebRtcTrack({
                                uid: user.uid,
                                audioTrack: null,
                            }),
                        );

                        //mute 상태 업데이트
                        updateMuteState(user.uid, true);
                    }

                    if (mediaType === 'video') {
                        if (user.videoTrack) {
                            await agoraEngine.current.unsubscribe(user, mediaType);
                        }

                        dispatch(
                            updateSpaceUserWebRtcTrack({
                                uid: user.uid,
                                videoTrack: null,
                            }),
                        );
                    }
                });
            });

            agoraEngine.current.on('volume-indicator', volumes => {
                volumes.forEach(volume => {
                    //volume 상태 업데이트
                    const matchedUserID = Object.keys(webRtcSessionsRef.current).filter(
                        userID => webRtcSessionsRef.current[userID].uid === volume.uid,
                    );
                    if (matchedUserID.length > 0) {
                        // console.log(`user ${matchedUserID[0]} volume ${volume.level}`);
                        dispatch(
                            updateSpaceUserVolume(
                                matchedUserID[0],
                                volume.level > 35 ? parseInt(volume.level) : 0,
                            ),
                        );
                    } else {
                        console.log(`user not found ${volume.uid}`);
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
            const agoraAppid = decrypt(spaceAgora.agora_appid);
            const agoraChannelName = spaceAgora.agora_channel_name;
            const token = spaceAgora.token;
            const uid = null;

            const agora = await agoraEngine.current.join(agoraAppid, agoraChannelName, token, uid);
            notifyAgoraJoin({
                [currentUserID]: {
                    uid: agora,
                },
            });

            dispatch(setAgoraConnectionStatus(true));
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.error(e.message);
            }
        }
    };

    // const toggleMuteAudio = isMute => {
    //     if (!localTracks.current.audio_track || !isAgoraConnected) return;

    //     localTracks.current.audio_track.setEnabled(isMute);
    // };

    const publishUnpublishAudioTrack = async isEnable => {
        try {
            if (isEnable) {
                if (!localTracks.current.audio_track || localTracks.current.audio_track._isClosed) {
                    const result = await getAudioTrack();

                    if (!result) {
                        throw new Error('local audio track is not available');
                    }
                }
                await agoraEngine.current.publish(localTracks.current.audio_track);

                console.log('local audio track published');

                dispatch(
                    updateSpaceUserWebRtcTrack({
                        userID: currentUserID,
                        audioTrack: localTracks.current.audio_track,
                    }),
                );
            } else {
                if (localTracks.current.audio_track) {
                    await handleAudioTrackStop();

                    dispatch(
                        updateSpaceUserWebRtcTrack({
                            userID: currentUserID,
                            audioTrack: null,
                        }),
                    );
                }
            }
        } catch (error) {
            console.log(`track handing error ${error.message}`);
        }
    };

    const publishUnpublishVideoTrack = async (isEnable, isChangeSource) => {
        try {
            if (isEnable) {
                const result = await getVideoTrack();

                if (!result) {
                    throw new Error('local video track is not available');
                }

                await agoraEngine.current.publish(localTracks.current.video_track);
                localTracks.current.video_track.on('transceiver-updated', e => console.log(e));
                //사용자에게 알리기
                const width =
                    localTracks.current.video_track._originMediaStreamTrack?.getSettings().width;
                const height =
                    localTracks.current.video_track._originMediaStreamTrack?.getSettings().height;

                console.log('local video track published');

                //내부적으로 소스변경이라면 새로운 컨텐트 열지 않음
                if (!isChangeSource) {
                    if (videoSource === 'camera') {
                        notifyOpenCam(windowInfo.active_window, { width, height });
                    } else if (videoSource === 'screen_share') {
                        notifyOpenScreenShare(windowInfo.active_window, { width, height });
                    }
                }

                dispatch(
                    updateSpaceUserWebRtcTrack({
                        userID: currentUserID,
                        videoTrack: localTracks.current.video_track,
                    }),
                );
            } else {
                if (localTracks.current.video_track) {
                    await handleVideoTrackStop();
                    dispatch(setIsMirrorMode(false));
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
    };

    return <div id="WebRTC" className={'VideoNone'} ref={ref}></div>;
};

export default React.memo(WebRTC);
