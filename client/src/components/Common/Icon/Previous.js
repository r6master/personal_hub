import React from 'react';

function Previous(props) {
    const { color, size } = props;

    //default data
    let iconColor = 'white';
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
                d="M6.66699 24L6.66699 8M25.3337 24L25.3337 8L12.0003 16L25.3337 24Z"
                stroke={iconColor}
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Previous;
