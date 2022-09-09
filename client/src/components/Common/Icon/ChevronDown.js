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
                d="M4.66675 6.66675L8.00008 10.0001L11.3334 6.66675"
                stroke={iconColor}
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default ChevronDown;
