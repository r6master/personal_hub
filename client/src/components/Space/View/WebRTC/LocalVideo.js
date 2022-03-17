import React, { useEffect, useState, useRef, useCallback } from 'react';
import '../../Style/Spaces.css';
import { joinWebRTC, peerConnectionSocket, subscribeConnection } from '../../webrtcSocket';
import { useDispatch, useSelector } from 'react-redux';
import { sendDataDataChannel } from '../../webrtcSocket';

const LocalVideo = props => {
    const dispatch = useDispatch();
    const { spaceID, currentUser, handleNotificationOpen } = props;
    const [isArCAM, setIsArCAM] = useState(false);
    const videoStream = useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const users = useSelector(state => state.spaces.space.users);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const touchRef = useRef(null);

    useEffect(async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
            handleNotificationOpen('enumerateDevices()를 지원하지 않습니다.', 'success');
            return;
        }

        // 카메라와 마이크 리스트

        navigator.mediaDevices
            .enumerateDevices()
            .then(function (devices) {
                devices.forEach(function (device) {
                    handleNotificationOpen(
                        device.kind + ': ' + device.label + ' id = ' + device.deviceId,
                        'success',
                    );
                });
            })
            .catch(function (err) {
                handleNotificationOpen(err.name + ': ' + err.message, 'success');
            });

        let localStream = await getLocalStream();
        subscribeConnection(spaceID, currentUser);
        joinWebRTC(spaceID, currentUser);
        peerConnectionSocket(dispatch, currentUser, spaceID, localStream, users);
        updateVideoTrack();
        return () => {};
    }, []);

    useEffect(() => {
        if (videoStream.current.srcObject === null) return;

        videoStream.current.srcObject.getTracks().forEach(track => {
            if (track.kind == 'audio') {
                track.enabled = webRTCOption.isMic;
            }
        });
    }, [webRTCOption]);

    useEffect(() => {
        if (videoStream.current.srcObject === null) return;
        updateVideoTrack();
    }, [contents]);

    const updateVideoTrack = () => {
        let content = null;
        if (contents) {
            let myContents = contents.filter(element => element.user_id === currentUser);

            if (myContents && myContents.length !== 0) {
                content = myContents.reduce(function (prev, current) {
                    return prev.last_time_use > current.last_time_use ? prev : current;
                });
            }
        }
        if (!content) {
            content = {
                activate: false,
            };
        }
        setIsArCAM(content.activate);
        videoStream.current.srcObject.getTracks().forEach(track => {
            if (track.kind == 'video') {
                track.enabled = content.activate;
            }
        });
    };

    const openCamera = async (cameraId, minWidth, minHeight, maxFrame) => {
        const constraints = {
            audio: true,
            video: {
                deviceId: cameraId,
            },
        };
        let stream = await navigator.mediaDevices.getUserMedia(constraints);
        videoStream.current.srcObject = stream;
        return stream;
    };
    const getConnectedDevices = async type => {
        const devices = await navigator.mediaDevices.enumerateDevices();
        return devices.filter(device => device.kind === type);
    };

    const getLocalStream = async inputType => {
        const cameras = await getConnectedDevices('videoinput');
        if (cameras && cameras.length > 0) {
            const stream = await openCamera(cameras[0].deviceId);
            return stream;
        } else {
            return null;
        }
    };

    const getCoordinates = e => {
        let x = e.nativeEvent.offsetX/touchRef.current.offsetWidth;
        let y = e.nativeEvent.offsetY/touchRef.current.offsetHeight;
        sendDataDataChannel(JSON.stringify({
            type: 'mode',
            mode: 'stamp',
            option: JSON.stringify({
              stamp: 'arrowDown'
            })
          }));
        sendDataDataChannel(JSON.stringify({
            type: 'pointing',
            pointing:'Click',
            position:{x:x,y:y}
          }));
    };

    return (
        <div  id={'video_' + currentUser} className={isArCAM ? 'Video' : 'VideoNone'}>
            <video  playsInline autoPlay ref={videoStream}></video>
            <div ref={touchRef} id='touchFrame' onMouseDown={getCoordinates}></div>
        </div>
    );
};
export default LocalVideo;
