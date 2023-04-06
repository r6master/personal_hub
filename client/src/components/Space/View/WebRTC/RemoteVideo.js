import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import { AgoraVideoPlayer, AgoraAudioPlayer, useMicrophoneAndCameraTracks } from 'agora-rtc-react';

const RemoteVideo = props => {
    const { tracks, userId } = props;
    const dispatch = useDispatch();
    const [isCAM, setIsCAM] = useState(false);
    const ref = useRef(null);

    const renderAgoraVideoPlayer = () => {
        if (!tracks || (!tracks.videoTrack && !tracks.audioTrack)) return;
        let data = {};

        // if (tracks.videoTrack) {
        //     data.videoTrack = tracks.videoTrack;
        // }
        if (tracks.audioTrack) {
            data.audioTrack = tracks.audioTrack;
        }

        if (data.audioTrack || data.videoTrack)
            return (
                <AgoraVideoPlayer
                    id={'video_' + userId}
                    className={isCAM ? 'Video' : 'VideoNone'}
                    {...data}
                />
            );
    };

    return <>{renderAgoraVideoPlayer()}</>;
};
export default RemoteVideo;
