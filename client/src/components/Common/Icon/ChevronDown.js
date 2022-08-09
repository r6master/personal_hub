import React from 'react';

function ChevronDown(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#979797';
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
            viewBox="0 0 8 5"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M0.666672 0.666504L4 3.99984L7.33334 0.666504"
                stroke={iconColor}
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default ChevronDown;
