import React from 'react';

function ChevronDownSmall(props) {
    const { color, size } = props;

    //default data
    let iconColor = 'black';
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
            viewBox="0 0 16 17"

            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M4.66663 7.46973L7.99996 10.8031L11.3333 7.46973"
                stroke={iconColor}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default ChevronDownSmall;
