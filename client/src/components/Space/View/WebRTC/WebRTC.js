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
    notifyAgoraJoin,
    socketDisconnect,
} from '../../socket';
import { isMobile } from 'react-device-detect';
import { createBrowserHistory } from 'history';
import { updateSpaceAgoraUser } from '../../../../actions';

const WebRTC = props => {
    const {
        currentUserID,
        isMute,
        onOpenShareVideoSteam,
        isShareVideoStream,
        isComponentReset,
        isSound,
    } = props;
    const space = useSelector(state => state.space);
    const storeAgoraUser = useSelector(state => state.space.agora.users);
    const history = createBrowserHistory();
    const dispatch = useDispatch();
    const localTracks = React.useRef({
        audioTrack: null,
        videoTrack: null,
    });
    const agoraEngine = React.useRef();
    const ref = React.useRef();
    const agoraUid = React.useRef();
    const agoraUser = React.useRef({});
    const [trackHistory, setTrackHistory] = React.useState({});

    React.useEffect(async () => {
        try {
            if (storeAgoraUser === undefined) return;
            console.log(trackHistory)
            for (let key of Object.keys(storeAgoraUser)) {
                console.log(trackHistory[key][trackHistory[key].length -1])
                if (
                    trackHistory[key] &&
                    trackHistory[key][trackHistory[key].length -1] &&
                    trackHistory[key][trackHistory[key].length -1].videoTrack
                ) {
                    dispatch(
                        updateSpaceAgoraUser({
                            [key]: { videoTrack: trackHistory[key][trackHistory[key].length -1].videoTrack },
                        }),
                    );
                }
            }
        } catch (e) {
            console.log(e);
        }
    }, [trackHistory]);

    React.useEffect(() => {
        console.log(trackHistory);
        if (storeAgoraUser === undefined || trackHistory === undefined || agoraUser.current === undefined) return;
        let historyList = trackHistory;
        let isChange = false;
        for (let userID of Object.keys(storeAgoraUser)) {
            if (trackHistory[userID] && trackHistory[userID].length > 1) {
                let trackList = trackHistory[userID];
                console.log(trackList);
                for (let idx = 0; idx < trackList.length - 1; idx++) {
                    let track = Object.values(trackList[idx]);
                    console.log(track);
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
                historyList[userID] = [trackList[trackList.length - 1]]
            }
        }
        console.log(historyList);
        if (isChange) setTrackHistory(prev => {return {...prev, ...historyList}})
    }, [trackHistory])

    React.useEffect(() => {
        if (storeAgoraUser === undefined || trackHistory === undefined || Object.keys(agoraUser.current).length === 0) return;
        console.log(agoraUser.current)

        for (let userID of Object.keys(storeAgoraUser)) {
            let uid = String(storeAgoraUser[userID].uid)
            if (!agoraUser.current[uid]) continue;
            if (trackHistory[userID]) {
                if (trackHistory[userID].find(el => Object.keys(el).includes(uid))) continue;
                setTrackHistory(prev => {return {...prev, [userID] : [...trackHistory[userID], {[uid] : agoraUser.current[uid]}]}})
            } else {
                setTrackHistory(prev => {return {...prev, [userID] : [{[uid] : agoraUser.current[uid]}]}})
            }
            dispatch(
                updateSpaceAgoraUser({
                    [userID]: { videoTrack: agoraUser.current[uid].videoTrack },
                }),
            );
        }
    }, [storeAgoraUser, agoraUser.current])

    React.useEffect(async () => {
        try {
            agoraEngine.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

            const agoraAppid = decrypt(space.agora.agora_appid);
            const agoraChannelName = space.agora.agora_channel_name;
            const token = space.agora.token;
            const uid = null;

            await getAudio();

            const agora = await agoraEngine.current.join(agoraAppid, agoraChannelName, token, uid);
            notifyAgoraJoin({
                [currentUserID]: {
                    uid: agora,
                },
            });
            agoraUid.current = agora;

            console.log(agoraEngine.current, '!!');
            agoraEngine.current.on('connection-state-change', async e => {
                console.log('Connection state changed:', e.prevState, '===>', e.curState);
            });
            agoraEngine.current.on('connection-lost', async e => {
                console.log('Connection lost!!', e);
            });
            agoraEngine.current.on('connection-interrupted', async e => {
                console.log('Connection interrupted!!', e);
            });
            agoraEngine.current.on('live-streaming-error', async e => {
                console.log('Live streaming error!!', e);
            });
            agoraEngine.current.on('exception', async e => {
                console.log('exception!!', e);
            });
            agoraEngine.current.on('content-inspect-error', async e => {
                console.log('Content inspect error!!', e);
            });
            agoraEngine.current.on('user-left', async e => {
                console.log('user left!!', e);
            });

            agoraEngine.current.on('user-published', async (user, mediaType) => {
                await agoraEngine.current.subscribe(user, mediaType);
                console.log('subscribe success');
                if (mediaType === 'video') {
                    updateAgoraInfo({
                        [user.uid]: { videoTrack: user.videoTrack },
                    });
                }

                if (mediaType === 'audio') {
                    if (user.audioTrack) {
                        if (space.local_device.speaker) {
                            user.audioTrack.play();
                        } else {
                            user.audioTrack.stop();
                        }
                        updateAgoraInfo({
                            [user.uid]: { audioTrack: user.audioTrack },
                        });
                    }
                }

                agoraEngine.current.on('user-unpublished', async (user, mediaType) => {
                    if (mediaType === 'audio') {
                        if (user.audioTrack) {
                            await agoraEngine.current.unsubscribe(user, mediaType);
                        }
                        updateAgoraInfo({
                            [user.uid]: { audioTrack: null },
                        });
                    }

                    if (mediaType === 'video') {
                        if (user.videoTrack) {
                            await agoraEngine.current.unsubscribe(user, mediaType);
                        }
                        updateAgoraInfo({
                            [user.uid]: { videoTrack: null },
                        });
                    }
                });
            });

            agoraEngine.current.on('ConnectionStateChanged', (newState, reason) => {
                console.log('reason', reason);
            });

            await agoraEngine.current.publish(localTracks.current.audioTrack);
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.error(e.message);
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
                    localTracks.current.videoTrack.stop();
                    localTracks.current.videoTrack.close();
                }

                if (agoraUser.current && Object.keys(agoraUser.current).length > 0)
                    for (let key of Object.keys(agoraUser.current)) {
                        if (!agoraUser.current[key].audioTrack) continue;
                        agoraUser.current[key].audioTrack.stop();
                    }
                console.log('user left agora space!');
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

                    if (agoraUser.current) {
                        for (let key of Object.keys(agoraUser.current)) {
                            if (agoraUser.current[key].audioTrack) agoraUser.current[key].audioTrack.stop();
                        }
                    }
                    console.log('user left agora space!!');
                    await agoraEngine.current.leave();
                }
            });
        } catch (e) {
            console.log(e);
        }
    }, [history]);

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
        if (!agoraUser.current) return;
        for (let key of Object.keys(agoraUser.current)) {
            if (!agoraUser.current[key].audioTrack) continue;
            console.log(agoraUser.current[key])
            if (isSound) {
                agoraUser.current[key].audioTrack.play();
            } else {
                agoraUser.current[key].audioTrack.stop();
            }
            console.log(agoraUser.current[key])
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
                const uid = agoraUid.current;
                if (isMobile) {
                    if (localTracks.current?.videoTrack) {
                        localTracks.current.videoTrack.close();
                        localTracks.current.videoTrack.stop();
                        await agoraEngine.current?.unpublish(localTracks.current.videoTrack);
                    }
                    localTracks.current.videoTrack = await AgoraRTC.createCameraVideoTrack({
                        encoderConfig: '1080p',
                        facingMode: 'environment',
                    });
                    await agoraEngine.current?.publish(localTracks.current.videoTrack);
                    updateAgoraInfo({
                        [uid]: { videoTrack: localTracks.current.videoTrack },
                    });

                    notifyOpenCam({
                        width: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                            .width,
                        height: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                            .height,
                    });
                } else {
                    const stream = await openScreen();

                    if (stream) {
                        if (localTracks.current?.videoTrack) {
                            localTracks.current.videoTrack.close();
                            localTracks.current.videoTrack.stop();
                            await agoraEngine.current?.unpublish(localTracks.current.videoTrack);
                        }
                        var videoTracks = stream.getVideoTracks();
                        localTracks.current.videoTrack = AgoraRTC.createCustomVideoTrack({
                            mediaStreamTrack: videoTracks[0],
                        });
                        await agoraEngine.current?.publish(localTracks.current.videoTrack);
                        updateAgoraInfo({
                            [uid]: { videoTrack: localTracks.current.videoTrack },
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

    React.useEffect(async () => {
        const contents = space.contents.filter(
            element =>
                element.info.type === types.SCREEN_SHARE_TOOL ||
                element.info.type === types.AR_CAM_TOOL,
        );
        const localContent = contents.find(element => element.open_by.id === currentUserID);
        if (!localContent) {
            onOpenShareVideoSteam(false);
            if (
                localTracks.current &&
                localTracks.current.videoTrack &&
                agoraUser.current[agoraUid.current] &&
                agoraUser.current[agoraUid.current].videoTrack
            ) {
                await agoraEngine.current.unpublish(localTracks.current.videoTrack);
                localTracks.current.videoTrack.close();
                updateAgoraInfo({
                    [agoraUid.current]: { videoTrack: null },
                });
            }
        }
    }, [space && space.contents]);

    const openScreen = async () => {
        try {
            return await navigator.mediaDevices.getDisplayMedia({ video: true });
        } catch (e) {
            console.log('(ERROR)' + e.message);
        }
    };

    const updateAgoraInfo = data => {
        let users = agoraUser.current ? agoraUser.current : {};
        let key = Object.keys(data)[0];
        for (let key of Object.keys(users)) {
            if (users[key] === data[key]) {
                delete users[key];
            }
        }
        users = {
            ...users,
            [key]: {
                ...users[key],
                ...data[key],
            },
        };
        agoraUser.current = {...users};
    };

    return (
        <div
            id="WebRTC"
            className={'VideoNone'}
            ref={ref}
            onClick={() => {
                console.log(agoraEngine.current.remoteUsers);
            }}
        ></div>
    );
};
export default WebRTC;
