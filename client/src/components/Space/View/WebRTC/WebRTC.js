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
import { AgoraVideoPlayer, AgoraAudioPlayer, useMicrophoneAndCameraTracks } from 'agora-rtc-react';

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
            const agora_channel_name = agora.agora_channel_name;
            const token = agora.token;
            const zinnospace_userid = agora.zinnospace_userid;

            await getAudio();
            await getVideo();
            await agoraEngine.join(agora_appid, agora_channel_name, token, zinnospace_userid);
            await agoraEngine.publish([
                localTracks.current.audioTrack,
                localTracks.current.videoTrack,
            ]);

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

    return (
        <div className={isCAM ? 'WebRTCContainer' : 'VideoNone'}>
            {localTracks.current.videoTrack && (
                <AgoraVideoPlayer videoTrack={localTracks.current.videoTrack} />
            )}
        </div>
    );
};
export default WebRTC;
