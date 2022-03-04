import React, { useEffect, useState, useRef } from 'react';
import '../../../Style/Spaces.css';
import { useSelector, useDispatch } from 'react-redux';
import { sendDataDataChannel } from '../../webrtcSocket';
import { addContentMarkUp } from '../../../../../actions';
import * as types from '../../type';
import { ActionCreators } from 'redux-undo';

const RemoteVideo = props => {
    const { user } = props;
    const dispatch = useDispatch();
    const videoStream = useRef(null);
    const [isArCAM, setIsArCAM] = useState(false);
    const contents = useSelector(state => state.spaces.space.contents);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const touchRef = useRef(null);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const [isDragMove, setIsDragMove] = useState(false);

    useEffect(() => {
        if (videoStream.current.srcObject === null) return;

        videoStream.current.srcObject.getTracks().forEach(track => {
            if (track.kind == 'audio') {
                track.enabled = webRTCOption.isSound;
            }
        });

        if (toolBarOption === {}) return;
        sendDataDataChannel(JSON.stringify(toolBarOption));
    }, [webRTCOption]);

    useEffect(() => {
        if (user.remoteStream) {
            user.remoteStream.map(element => (videoStream.current.srcObject = element.stream));
            updateVideoTrack();
        }
    }, [user, contents]);

    useEffect(() => {
        sendDataDataChannel(JSON.stringify(toolBarOption));
    }, [toolBarOption]);

    const updateVideoTrack = () => {
        let content = null;
        if (contents) {
            let remoteContents = contents.filter(element => element.user_id === user.user_id);

            if (remoteContents && remoteContents.length !== 0) {
                content = remoteContents.reduce(function (prev, current) {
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

    const getCoordinates = e => {
        let x = e.nativeEvent.offsetX / touchRef.current.offsetWidth;
        let y = e.nativeEvent.offsetY / touchRef.current.offsetHeight;
        return { x: x, y: y };
    };

    const handelClick = e => {
        let data = {
            type: 'pointing',
            pointing: 'Click',
            position: getCoordinates(e),
        };
        sendDataDataChannel(JSON.stringify(data));
        dispatch(
            addContentMarkUp({
                option: toolBarOption,
                pointing: data,
            }),
        );
    };

    const handelMouseUp = e => {
        let data = {
            type: 'pointing',
            pointing: 'MoveDone',
            position: getCoordinates(e),
        };
        setIsDragMove(false);
        sendDataDataChannel(JSON.stringify(data));
        if (toolBarOption.mode !== types.WAND_TOOL) {
            dispatch(
                addContentMarkUp({
                    option: toolBarOption,
                    pointing: data,
                }),
            );
        }
    };

    const handelMouseDown = e => {
        let data = {
            type: 'pointing',
            pointing: 'StartMove',
            position: getCoordinates(e),
        };
        setIsDragMove(true);
        sendDataDataChannel(JSON.stringify(data));
    };

    const handelMouseMove = e => {
        sendDataDataChannel(
            JSON.stringify({
                type: 'pointing',
                pointing: 'Moving',
                position: getCoordinates(e),
            }),
        );
    };

    return (
        <div id={'video_' + user.user_id} className={isArCAM ? 'Video' : 'VideoNone'}>
            <video playsInline autoPlay ref={videoStream}></video>
            <div
                ref={touchRef}
                id="touchFrame"
                onClick={e => toolBarOption.mode === types.STAMP_TOOL && handelClick(e)}
                onMouseMove={e => isDragMove && handelMouseMove(e)}
                onMouseUp={handelMouseUp}
                onMouseDown={handelMouseDown}
            ></div>
        </div>
    );
};
export default RemoteVideo;
