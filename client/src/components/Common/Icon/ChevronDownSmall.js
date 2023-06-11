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
            viewBox="0 0 17 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M5.16675 6.66699L8.50008 10.0003L11.8334 6.66699"
                stroke={iconColor}
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default ChevronDownSmall;
