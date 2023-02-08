import React from 'react';

function TreeCheck(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#3E7BFA';
    let iconSize = 20;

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
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect x="2" y="2" width="16" height="16" rx="4" fill="#3E7BFA" />
            <path
                d="M5 10L15 10"
                stroke="white"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default TreeCheck;
