import React, { useRef, useState, useEffect } from 'react';

const Video = props => {
    const { targetID, stream, muted, styles } = props;
    const ref = useRef(null);
    const [isMuted, setIsMuted] = useState(false);

    useEffect(async () => {
        if (ref.current && stream !== null) ref.current.srcObject = stream;
        if (muted) setIsMuted(muted);
    });

    const getCoordinates = e => {
        console.log('Mouse-X', e.nativeEvent.offsetX);
        console.log('Mouse-Y', e.nativeEvent.offsetY);
    };

    return (
        <div id={`remoteMedia_${targetID}`} className={styles}>
            <video
                onMouseDown={getCoordinates}
                playsInline
                autoPlay
                muted={isMuted}
                id={`video_${targetID}`}
                ref={ref}
            ></video>
        </div>
    );
};
export default Video;
