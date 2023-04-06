import * as React from 'react';
import '../../Style/Spaces.css';
import LocalVideo from './LocalVideo';
import RemoteVideo from './RemoteVideo';
import { useSelector, useDispatch } from 'react-redux';
import * as types from '../../type';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { decrypt } from '../../../../utils/cipher';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import {
    notifyOpenScreenShare,
    notifyOpenCam,
    notifyUpdateNavigation,
    notifyCloseContent,
    notifyOpenContent,
} from '../../socket';
import { isMobile } from 'react-device-detect';

const WebRTC = props => {
    const {
        currentUserID,
        isMute,
        onNotificationOpen,
        onOpenShareVideoSteam,
        isShareVideoStream,
        isComponentReset,
        isQuickCapture,
        setIsQuickCapture,
        isNote,
    } = props;
    const space = useSelector(state => state.space);
    const dispatch = useDispatch();
    const attendees = useSelector(state => state.space.users.attendees);
    const [isCAM, setIsCAM] = React.useState(false);
    const [isLocalCam, setIsLocalCam] = React.useState(false);
    const [remoteUsers, setRemoteUsers] = React.useState({});
    const localTracks = React.useRef({
        audioTrack: null,
        videoTrack: null,
    });
    const agoraEngine = React.useRef();
    const ref = React.useRef();

    React.useEffect(async () => {
        try {
            agoraEngine.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
            // await agoraEngine.current.publish(Object.values(localTracks));
            const request = await axios.put(
                '/api/space_token',
                { space_id: space.info.id },
                await checkTokenExpire(),
            );

            const { agora } = request.data;

            const agora_appid = decrypt(agora.agora_appid);
            const agora_channel_name = agora.agora_channel_name;
            const token = agora.token;
            const zinnospace_userid = agora.zinnospace_userid;

            await getAudio();
            await getVideo();
            await agoraEngine.current.join(
                agora_appid,
                agora_channel_name,
                token,
                zinnospace_userid,
            );
            await agoraEngine.current.publish(localTracks.current.audioTrack);

            if (isMobile) {
                await agoraEngine.current.publish(localTracks.current.videoTrack);
            }

            agoraEngine.current.on('user-joined', async () => {});

            agoraEngine.current.on('user-published', async (user, mediaType) => {
                let users = remoteUsers;
                if (!users[user.uid]) {
                    users[user.uid] = {};
                }
                // Subscribe to the remote user when the SDK triggers the "user-published" event.
                await agoraEngine.current.subscribe(user, mediaType);
                console.log('subscribe success');
                // Subscribe and play the remote video in the container If the remote user publishes a video track.
                if (mediaType == 'video') {
                    users[user.uid] = {
                        videoTrack: user.videoTrack,
                    };
                }
                // Subscribe and play the remote audio track If the remote user publishes the audio track only.
                if (mediaType == 'audio') {
                    users[user.uid] = {
                        audioTrack: user.audioTrack,
                    };
                    user.audioTrack.play();
                }
                setRemoteUsers(users);
                // Listen for the "user-unpublished" event.
                agoraEngine.current.on('user-unpublished', async (user, mediaType) => {
                    console.log(user.uid + 'has left the channel');
                    await agoraEngine.current.unsubscribe(user, mediaType);
                    let users = remoteUsers;
                    // Subscribe and play the remote video in the container If the remote user publishes a video track.
                    if (mediaType == 'video') {
                        users[user.uid] = {
                            videoTrack: null,
                        };
                    }
                    // Subscribe and play the remote audio track If the remote user publishes the audio track only.
                    if (mediaType == 'audio') {
                        users[user.uid] = {
                            audioTrack: null,
                        };
                    }
                    if (!users[user.uid].audioTrack && !users[user.uid].videoTrack) {
                        delete users[user.uid];
                        setRemoteUsers(users);
                    }
                });
                return async () => {
                    await agoraEngine.current.leave();
                };
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log(e.message);
            }
        }
    }, []);

    React.useEffect(async () => {
        if (!isComponentReset) return;
        if (localTracks.current.audioTrack) {
            localTracks.current.audioTrack.close();
        }

        if (localTracks.current.videoTrack) {
            localTracks.current.videoTrack.close();
        }
    }, [isComponentReset]);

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

    const getVideo = async () => {
        if (!localTracks.current.videoTrack) {
            localTracks.current.videoTrack = await AgoraRTC.createCameraVideoTrack({
                encoderConfig: '1080p',
                facingMode: 'environment',
            });
        }
    };

    React.useEffect(async () => {
        let contents = space.contents.filter(
            element =>
                element.isActivated &&
                (element.info.type === types.SCREEN_SHARE_TOOL ||
                    element.info.type === types.AR_CAM_TOOL),
        );
        if (contents && contents.length > 0) {
            setIsCAM(true);
        } else {
            setIsCAM(false);
        }
    }, [space.contents]);

    React.useEffect(async () => {
        for (let key of Object.keys(remoteUsers)) {
            if (!remoteUsers[key].audioTrack) continue;
            if (space.localDevice.speaker) {
                remoteUsers[key].audioTrack.setVolume(100);
            } else {
                remoteUsers[key].audioTrack.setVolume(0);
            }
        }
    }, [space.localDevice && space.localDevice.speaker]);

    React.useEffect(() => {
        if (!localTracks || !localTracks.current || !localTracks.current.audioTrack) return;
        if (isMute) {
            localTracks.current.audioTrack.setEnabled(false);
        } else {
            localTracks.current.audioTrack.setEnabled(true);
        }
    }, [isMute]);

    React.useEffect(async () => {
        if (isShareVideoStream) {
            if (isMobile) {
                notifyOpenCam({
                    width: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                        .width,
                    height: localTracks.current.videoTrack._originMediaStreamTrack.getSettings()
                        .height,
                });
            } else {
                const stream = await openScreen();

                if (stream) {
                    var videoTracks = stream.getVideoTracks();
                    localTracks.current.videoTrack = AgoraRTC.createCustomVideoTrack({
                        mediaStreamTrack: videoTracks[0],
                    });
                    await agoraEngine.current.publish(localTracks.current.videoTrack);

                    notifyOpenCam({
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
    }, [isShareVideoStream]);

    React.useEffect(() => {
        const contents = space.contents.filter(
            element =>
                element.info.type === types.SCREEN_SHARE_TOOL ||
                element.info.type === types.AR_CAM_TOOL,
        );

        for(let content of contents){
            updateVideoTag(content);
        }
        
    }, [space && space.contents]);

    const openScreen = async () => {
        try {
            return await navigator.mediaDevices.getDisplayMedia({ video: true });
        } catch (e) {
            console.log('(ERROR)' + e.message);
        }
    };

    const updateVideoTag = async content => {
        if (content) {
            if (content.isActivated) {
                setIsCAM(true);
                if (content.openBy.id === currentUserID) {
                    setIsLocalCam(true);
                    if (!isMobile) {
                        localTracks.current.videoTrack.on('track-ended', () => {
                            notifyCloseContent(content.id);
                        });
                    }
                } else if (
                    remoteUsers[content.openBy.id] &&
                    remoteUsers[content.openBy.id].videoTrack
                ) {
                    remoteUsers[content.openBy.id].videoTrack.play('WebRTC');
                }
            }
            else{
                if (content.openBy.id === currentUserID) {
                    setIsLocalCam(false);
                } else if (
                    remoteUsers[content.openBy.id] &&
                    remoteUsers[content.openBy.id].videoTrack
                ) {
                    remoteUsers[content.openBy.id].videoTrack.stop();
                }
            }
        } else {
            onOpenShareVideoSteam(false);
            if (!isMobile && isLocalCam) {
                await agoraEngine.current.unpublish(localTracks.current.videoTrack);
                localTracks.current.videoTrack.close();
            }

            for (let key of Object.keys(remoteUsers)) {
                if (remoteUsers[key].videoTrack) remoteUsers[key].videoTrack.stop();
            }
        }
    };

    return (
        <div id="WebRTC" className={isCAM ? 'WebRTCContainer' : 'VideoNone'} ref={ref}>
            <LocalVideo
                currentUserId={currentUserID}
                tracks={localTracks.current}
                isShareVideoStream={isShareVideoStream}
                isCam={isLocalCam}
            />
        </div>
    );
};
export default WebRTC;
