import React, { useEffect, useState, useRef } from 'react';
import '../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';

const LocalVideo = props => {
    const dispatch = useDispatch();
    const {
        currentUserID,
    } = props;
    const [isCAM, setIsCAM] = useState(false);
    const ref = useRef(null);
    return (
        <>
            <div id={'video_' + currentUserID} className={isCAM ? 'Video' : 'VideoNone'}>
                <video playsInline autoPlay muted ref={ref} crossOrigin="anonymous"></video>
            </div>
        </>
    );
};
export default LocalVideo;
