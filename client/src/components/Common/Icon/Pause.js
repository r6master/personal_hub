import React from 'react';

function Pause(props) {
    const { size } = props;

    //default data

    let iconSize = 32;

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 144 144"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle opacity="0.5" cx="72" cy="72" r="72" fill="black" />
            <rect x="55" y="47" width="10" height="50" rx="2" fill="white" />
            <rect x="80" y="47" width="10" height="50" rx="2" fill="white" />
        </svg>
    );
}

export default Pause;
