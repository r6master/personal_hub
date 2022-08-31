import React from 'react';
import CrossCircle from '../../../../../Common/Button/CrossCircle';

const VideoTimeStamp = props => {
    const { timeMarkers, onMarkerClick, currentTime, open } = props;

    const [isActive, setIsActive] = React.useState(false);
    const [activeMarker, setActiveMarker] = React.useState();

    // React.useEffect(() => {
    //     console.log(currentTime);
    // }, [currentTime]);

    const printMarkerTime = time => {
        if (time >= 3600) return new Date(time * 1000).toISOString().substring(11, 19);

        return new Date(time * 1000).toISOString().substring(14, 19);
    };

    const handleMarkerClick = time => {
        onMarkerClick(time);
        setIsActive(!isActive);
    };

    return (
        <>
            {open && (
                <div className="TimeStampContainer">
                    <div className="TimeStampHeader Body1">
                        <span>Time Stamp</span>
                        <CrossCircle />
                    </div>
                    {timeMarkers &&
                        timeMarkers.map(({ time, title, description }) => {
                            return (
                                <>
                                    <div
                                        className={
                                            isActive ? 'TimeStampBox ActiveMarker' : 'TimeStampBox'
                                        }
                                        onClick={() => handleMarkerClick(time)}
                                    >
                                        {/* <div className="TimeStampBox" onClick={() => onMarkerClick(time)}> */}
                                        <div className="MarkerTime Caption1">
                                            {printMarkerTime(time)}
                                        </div>
                                        <div className="MarkerDescription">{description}</div>
                                    </div>
                                    {/* <hr /> */}
                                </>
                            );
                        })}
                </div>
            )}
        </>
    );
};

export default VideoTimeStamp;
