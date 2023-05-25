import React from 'react';

function VideoPlay(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#4C4C4C';
    let iconSize = 32;

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }
    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M16 5C9.928 5 5 9.928 5 16C5 22.072 9.928 27 16 27C22.072 27 27 22.072 27 16C27 9.928 22.083 5 16 5ZM19.3 18.453L16.11 20.29C15.726 20.5138 15.2895 20.6317 14.845 20.6317C14.4005 20.6317 13.964 20.5138 13.58 20.29C13.1929 20.0685 12.8718 19.748 12.6495 19.3614C12.4272 18.9748 12.3117 18.536 12.315 18.09V14.405C12.315 13.492 12.788 12.667 13.58 12.205C14.372 11.743 15.318 11.743 16.121 12.205L19.311 14.042C20.103 14.504 20.576 15.318 20.576 16.242C20.576 17.166 20.103 17.991 19.3 18.453Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default VideoPlay;
