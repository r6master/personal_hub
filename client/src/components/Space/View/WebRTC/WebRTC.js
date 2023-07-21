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
import * as logger from '../../../../utils/logger';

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
    const agoraUsers = React.useRef({});
    const [agoraUser, setAgoraUser] = React.useState({});
    const [trackHistory, setTrackHistory] = React.useState({});

    const audioTrackProfile = {
        encoderConfig: 'high_quality_stereo'
    };
    const videoTrackProfile = {
        encoderConfig: 
        {
            width: 640,
            // Specify a value range and an ideal value
            height: { ideal: 480, min: 400, max: 500 },
            frameRate: 15,
            bitrateMin: 600, bitrateMax: 1000,
        },
        optimizationMode: 'motion'
    };

    var isHighRemoteVideoQuality = true;

    React.useEffect(async () => {
        //다른 user의 변동사항이 발생했을때 동작
        console.log('UPDATED local agora user', agoraUser);
        try {
            if(!agoraUser) return;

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
                    agoraUser[storeAgoraUser[key].uid].videoTrack
                ) {
                    //add fallback strategy
                    agoraEngine.current.setStreamFallbackOption(storeAgoraUser[key].uid, 1);

                    //display remote user screen
                    console.log('UPDATE agora user state', key)
                    dispatch(
                        updateSpaceAgoraUser({
                            [key]: { videoTrack: agoraUser[storeAgoraUser[key].uid].videoTrack },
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
        try {
            initAgora();
            // joinAgoraAudioChannel();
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

                if (agoraUser && Object.keys(agoraUser).length > 0)
                    for (let key of Object.keys(agoraUser)) {
                        if (!agoraUser[key].audioTrack) continue;
                        agoraUser[key].audioTrack.stop();
                    }
                console.log('user left agora space!');
                await agoraEngine.current.leave();
                agoraEngine.stopProxyServer();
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

                    if (agoraUser) {
                        for (let key of Object.keys(agoraUser)) {
                            if (agoraUser[key].audioTrack) agoraUser[key].audioTrack.stop();
                        }
                    }
                    console.log('user left agora space!!');
                    await agoraEngine.current.leave();
                    agoraEngine.stopProxyServer();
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

        logger.debug(`MicrophoneChanged to ${changedDevice.state}`, true);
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

        logger.debug(`CameraChanged to ${changedDevice.state}`, true);
    };

    AgoraRTC.onPlaybackDeviceChanged = info => {
        console.log('speaker changed!', info.state, info.device);

        logger.debug(`PlaybackDeviceChanged to ${info.state}`, true);
    };

    const toggleAudioTrack = async () => {
        if (localTracks.current.audioTrack) {
            localTracks.current.audioTrack.stop();
        }
        localTracks.current.audioTrack = await AgoraRTC.createMicrophoneAudioTrack(audioTrackProfile);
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
            if (!localTracks.current.audioTrack) await toggleAudioTrack();
            await agoraEngine.current.publish(localTracks.current.audioTrack);
            // localTracks.current.audioTrack.setEnabled(true);
            logger.debug(`user requested to unmute`, true);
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
                    localTracks.current.videoTrack = await AgoraRTC.createCameraVideoTrack(videoTrackProfile);
                    await agoraEngine.current?.publish(localTracks.current.videoTrack);
                    console.log('UPDATE local agora user', uid);
                    setAgoraUser({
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
                        console.log('UPDATE local agora user', uid);
                        setAgoraUser({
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
                agoraUser[agoraUid.current] &&
                agoraUser[agoraUid.current].videoTrack
            ) {
                await agoraEngine.current.unpublish(localTracks.current.videoTrack);
                localTracks.current.videoTrack.close();
                console.log('UPDATE local agora user', agoraUid.current);
                setAgoraUser({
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

    const initAgora = () => {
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

        //evnet handling
        agoraEngine.current.on('connection-state-change', (curState, prevState) => {
            logger.debug(`Connection state changed ${prevState}->${curState}`, true);

            // if (curState == 'CONNECTED') {
            //     localNetworkTest();
            // }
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

        // Get the uplink network condition
        agoraEngine.current.on("network-quality", (quality) => {
            logger.debug(`network quality[1(best)...5(worst)]!! uplink:${quality.uplinkNetworkQuality}, downlink:${quality.downlinkNetworkQuality}`, true);

            if (quality.uplinkNetworkQuality > 2 || quality.downlinkNetworkQuality > 2) {
                //poor condition handling
                logger.debug(`bad network quality[1(best)...5(worst)]!! uplink:${quality.uplinkNetworkQuality}, downlink:${quality.downlinkNetworkQuality}`, true);
            }
        });

        agoraEngine.current.on('user-published', async (user, mediaType) => {
            await agoraEngine.current.subscribe(user, mediaType);
            logger.debug(`remote user-published ${mediaType} success`, true);

            inCallNetworkTest();

            if (mediaType === 'video') {
                console.log('UPDATE local agora user', user.uid);
                setAgoraUser({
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
                    console.log('UPDATE local agora user', user.uid);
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
                    console.log('UPDATE local agora user', user.uid);
                    setAgoraUser({
                        [user.uid]: { audioTrack: null },
                    });
                }

                if (mediaType === 'video') {
                    if (user.videoTrack) {
                        await agoraEngine.current.unsubscribe(user, mediaType);
                    }
                    console.log('UPDATE local agora user', user.uid);
                    setAgoraUser({
                        [user.uid]: { videoTrack: null },
                    });
                }
            });
        });

        agoraEngine.current.on('ConnectionStateChanged', (newState, reason) => {
            logger.debug(`ConnectionStateChanged to ${newState}, ${reason}`, true);
        });
    }

    const joinAgoraAudioChannel = async() => {
        //join agora and connect video track
        const agoraAppid = decrypt(space.agora.agora_appid);
        const agoraChannelName = space.agora.agora_channel_name;
        const token = space.agora.token;
        const uid = null;

        await toggleAudioTrack();

        logger.debug('Joining agora', false);

        const agoraJoinResult = await agoraEngine.current.join(agoraAppid, agoraChannelName, token, uid);
        //propagate user join
        notifyAgoraJoin({
            [currentUserID]: {
                uid: agoraJoinResult,
            },
        });
        agoraUid.current = agoraJoinResult;

        await agoraEngine.current.publish(localTracks.current.audioTrack);
    }

    const inCallNetworkTest = (uid) => {
        try {
            // The sample code uses debug console to show the call-quality statistics. In a real-world application, you can
            // add label or paragraph to the user interface to show the call-quality statistics.
            logger.debug(`testing in call network environment with ${uid}`, false);
        
            // Collect the call quality statistics.
            var localAudioStats = agoraEngine.current.getLocalAudioStats();
            logger.debug("Local audio stats = { sendBytes :" +localAudioStats.sendBytes + ", sendBitrate :" + localAudioStats.sendBitrate + ", sendPacketsLost :"
            + localAudioStats.sendPacketsLost+ " }", true);
            var localVideoStats = agoraEngine.current.getLocalVideoStats();
            logger.debug("Local video stats = { sendBytes :" +localVideoStats.sendBytes + ", sendBitrate :" + localVideoStats.sendBitrate +
            ", sendPacketsLost :" + localVideoStats.sendPacketsLost+ " }", true);
            var rtcStats = agoraEngine.current.getRTCStats();
            logger.debug("Channel statistics = { UserCount :" +rtcStats.UserCount + ", OutgoingAvailableBandwidth :" + rtcStats.OutgoingAvailableBandwidth +
            ", RTT :" + rtcStats.RTT + " }", true);

            // Collect the call quality statistics.
            var remoteAudioStats = agoraEngine.current.getRemoteAudioStats()[uid];
            logger.debug("Remote audio stats = { receiveBytes :" +remoteAudioStats.receivedBytes + ", receiveBitrate :" + remoteAudioStats.receiveBitrate +
            ", receivePacketsLost :" + remoteAudioStats.receivePacketsLost + "}", true);
            var remoteVideoStats = agoraEngine.current.getRemoteVideoStats()[uid];
            logger.debug("Remote video stats = { receiveBytes :" +remoteVideoStats.receiveBytes + ", receiveBitrate :" + remoteVideoStats.receiveBitrate +
            ", receivePacketsLost :" + remoteVideoStats.receivePacketsLost + " }", true);
        } catch (error) {
            logger.error(error.message);
        }
    }

    const probeNetworkTest = (uid) => {
        try {
        } catch (error) {
            logger.error(error.message);
        }
    }

    return <div id="WebRTC" className={'VideoNone'} ref={ref}></div>;
};
export default WebRTC;
