import React from 'react';

function Fail(props) {
    const { color, size } = props;

    let iconColor = '#FF6565';
    let iconSize = 24;

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={iconSize}
            height={iconSize}
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                stroke={iconColor}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5.63604 5.63604L18.364 18.364M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
            />
        </svg>
    );
}

export default Fail;
