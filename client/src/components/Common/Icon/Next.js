import React from 'react';

function Next(props) {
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
                d="M25.3337 8V24M6.66699 8V24L20.0003 16L6.66699 8Z"
                stroke={iconColor}
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Next;
