import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import { AgoraVideoPlayer, AgoraAudioPlayer, useMicrophoneAndCameraTracks } from 'agora-rtc-react';

const LocalVideo = props => {
    const { audioTrack, videoTrack } = props;
    const dispatch = useDispatch();
    const { currentUserID } = props;
    const [isCAM, setIsCAM] = useState(false);
    const ref = useRef(null);

    return (
        <>
            <div id={'video_' + currentUserID} className={isCAM ? 'Video' : 'VideoNone'}>
                {audioTrack && <AgoraAudioPlayer audioTrack={audioTrack} />}
                {videoTrack && <AgoraVideoPlayer videoTrack={videoTrack} />}
            </div>
        </>
    );
};
export default LocalVideo;
