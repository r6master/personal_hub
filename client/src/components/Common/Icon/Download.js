import React from 'react';

function Download(props) {
    const { size, color } = props;

    //default data
    let iconSize = 24;
    let iconColor = "white";

    if (size) {
        iconSize = size;
    }

    if (color) {
        iconColor = color;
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
                d="M13.3337 9.83333V12.5C13.3337 13.2364 12.7367 13.8333 12.0003 13.8333H4.00033C3.26395 13.8333 2.66699 13.2364 2.66699 12.5V9.83333M8.00033 10.5L8.00033 2.5M8.00033 10.5L5.33366 7.83333M8.00033 10.5L10.667 7.83333"
                stroke={iconColor}
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Download;
