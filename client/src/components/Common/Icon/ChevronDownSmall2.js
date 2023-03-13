import React from 'react';

function ChevronDownSmall(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#4c4c4c';
    let iconSize = 24;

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
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M7 10L12 15L17 10"
                stroke={iconColor}
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default ChevronDownSmall;
