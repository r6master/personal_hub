import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import { AgoraVideoPlayer, AgoraAudioPlayer, useMicrophoneAndCameraTracks } from 'agora-rtc-react';

const LocalVideo = props => {
    const { tracks, currentUserId, isCam } = props;
    const dispatch = useDispatch();
    const [originSize, setOriginSize] = React.useState(null);
    const ref = useRef(null);

    const renderAgoraVideoPlayer = () => {
        if (!tracks || (!tracks.videoTrack && !tracks.audioTrack)) return;
        let data = {};

        if (tracks.videoTrack) {
            data.videoTrack = tracks.videoTrack;
        }
        if (tracks.audioTrack) {
            data.audioTrack = tracks.audioTrack;
        }
        let stream = new MediaStream()
        stream.addTrack(tracks.videoTrack._originMediaStreamTrack)
        return (
            <AgoraVideoPlayer
                id={'video_' + currentUserId}
                className={isCam ? 'Video' : 'VideoNone'}
                {...data}
            />
        );
    };

    return (
        <>
            <div id={'video_' + currentUserId} className={isCam ? 'Video' : 'VideoNone'}>
                {renderAgoraVideoPlayer()}
            </div>
        </>
    );
};
export default LocalVideo;
