import React from 'react';

function Resume(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#12273D';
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
                d="M10.667 8V24L24.0003 16L10.667 8Z"
                stroke={iconColor}
                stroke-width="2"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Resume;
