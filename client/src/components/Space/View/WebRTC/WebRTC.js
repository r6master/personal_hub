import * as React from 'react';
import '../../Style/Spaces.css';
import LocalVideo from './LocalVideo';
import RemoteVideo from './RemoteVideo';
import { useSelector } from 'react-redux';
import * as types from '../../type';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { decrypt } from '../../../../utils/cipher';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';

const WebRTC = props => {
    const {
        currentUserID,
        onNotificationOpen,
        onOpenShareVideoSteam,
        isShareVideoStream,
        isComponentReset,
        isQuickCapture,
        setIsQuickCapture,
        isNote,
    } = props;
    const space = useSelector(state => state.space);
    const attendees = useSelector(state => state.space.users.attendees);
    const [isCAM, setIsCAM] = React.useState(false);
    const localTracks = React.useRef({
        audioTrack: null,
        videoTrack: null,
    });

    React.useEffect(async () => {
        try {
            const agoraEngine = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
            // await agoraEngine.publish(Object.values(localTracks));
            const request = await axios.put(
                '/api/space_token',
                { space_id: space.info.id },
                await checkTokenExpire(),
            );

            const { agora } = request.data;

            const agora_appid = decrypt(agora.agora_appid);
            const agora_app_certification = decrypt(agora.agora_app_certification);
            const agora_channel_name = agora.agora_channel_name;
            const token = agora.token;
            const zinnospace_userid = agora.zinnospace_userid;
            const uid = agora.uid;

            await getAudio();
            await agoraEngine.join(agora_appid, agora_channel_name, token, zinnospace_userid);
            await agoraEngine.publish(localTracks.current.audioTrack);

            agoraEngine.on('user-published', async (user, mediaType) => {
                // Subscribe to the remote user when the SDK triggers the "user-published" event.
                await agoraEngine.subscribe(user, mediaType);
                console.log('subscribe success');
                // Subscribe and play the remote video in the container If the remote user publishes a video track.
                if (mediaType == 'video') {
                }
                // Subscribe and play the remote audio track If the remote user publishes the audio track only.
                if (mediaType == 'audio') {
                }
                // Listen for the "user-unpublished" event.
                agoraEngine.on('user-unpublished', user => {
                    console.log(user.uid + 'has left the channel');
                });
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log(e.message);
            }
        }
    }, []);

    AgoraRTC.onMicrophoneChanged = async changedDevice => {
        // When plugging in a device, switch to a device that is newly plugged in.
        if (changedDevice.state === 'ACTIVE') {
            localTracks.audioTrack.setDevice(changedDevice.device.deviceId);
            // Switch to an existing device when the current device is unplugged.
        } else if (changedDevice.device.label === localTracks.audioTrack.getTrackLabel()) {
            const oldMicrophones = await AgoraRTC.getMicrophones();
            oldMicrophones[0] && localTracks.audioTrack.setDevice(oldMicrophones[0].deviceId);
        }
    };
    AgoraRTC.onCameraChanged = async changedDevice => {
        // When plugging in a device, switch to a device that is newly plugged in.
        if (changedDevice.state === 'ACTIVE') {
            localTracks.videoTrack.setDevice(changedDevice.device.deviceId);
            // Switch to an existing device when the current device is unplugged.
        } else if (changedDevice.device.label === localTracks.videoTrack.getTrackLabel()) {
            const oldCameras = await AgoraRTC.getCameras();
            oldCameras[0] && localTracks.videoTrack.setDevice(oldCameras[0].deviceId);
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

    const renderingRemoteVideo = () => {
        if (!attendees) return;

        let result = [];

        for (let userID of Object.keys(attendees)) {
            let content = space.contents.find(
                element =>
                    (element.openBy.id === userID &&
                        element.info.type === types.SCREEN_SHARE_TOOL) ||
                    (element.openBy.id === userID && element.info.type === types.AR_CAM_TOOL),
            );

            if (userID !== currentUserID) {
                result.push(
                    <RemoteVideo
                        key={userID}
                        spaceID={space.info.id}
                        userID={userID}
                        userStatus={attendees[userID].status}
                        content={content}
                        isQuickCapture={isQuickCapture}
                        setIsQuickCapture={setIsQuickCapture}
                        currentUserID={userID}
                        isNote={isNote}
                    />,
                );
            } else {
                result.push(
                    <LocalVideo
                        key={space.info.id}
                        onNotificationOpen={onNotificationOpen}
                        currentUserID={userID}
                        spaceID={space.info.id}
                        onOpenShareVideoSteam={onOpenShareVideoSteam}
                        isShareVideoStream={isShareVideoStream}
                        content={content}
                        isComponentReset={isComponentReset}
                        isQuickCapture={isQuickCapture}
                        setIsQuickCapture={setIsQuickCapture}
                        isNote={isNote}
                    />,
                );
            }
        }
        return result;
    };

    return <div className={isCAM ? 'WebRTCContainer' : 'VideoNone'}>{renderingRemoteVideo()}</div>;
};
export default WebRTC;
