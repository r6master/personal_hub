import React from 'react';
import Cross from '../../../../../Common/Button/Cross';

const VideoTimeStamp = props => {
    const { timeMarkers, onMarkerClick, open, selectedTimeMarker, onClose } = props;

    const printMarkerTime = time => {
        if (time >= 3600) return new Date(time * 1000).toISOString().substring(11, 19);

        return new Date(time * 1000).toISOString().substring(14, 19);
    };

    const handleMarkerClick = time => {
        onMarkerClick(time);
    };

    return (
        <>
            {open && (
                <>
                    <div className="TimeStampContainer">
                        <div className="TimeStampHeader Body1">
                            <span>Time Stamp</span>
                            <Cross size="14" onClick={onClose} />
                        </div>
                        <ul className="TimeStampBody">
                            {timeMarkers &&
                                timeMarkers.map(({ time, title }) => {
                                    return (
                                        <>
                                            <li
                                                className={
                                                    time === selectedTimeMarker.time
                                                        ? 'TimeStampBox ActiveMarker'
                                                        : 'TimeStampBox'
                                                }
                                                onClick={() => handleMarkerClick(time)}
                                            >
                                                <div className="MarkerTime Caption1">
                                                    {printMarkerTime(time)}
                                                </div>
                                                <span className="MarkerDescription Body1">
                                                    {title}
                                                </span>
                                            </li>
                                        </>
                                    );
                                })}
                        </ul>
                    </div>
                    <div className="TimeStampDescriptionBox">
                        <span>{selectedTimeMarker.description}</span>
                    </div>
                </>
            )}
        </>
    );
};

export default VideoTimeStamp;
