import React from 'react';

function ChevronDown(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#9E9EA7';
    let iconSize = 16;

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
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M4 6L7.99161 10L12 6"
                stroke={iconColor}
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default ChevronDown;
