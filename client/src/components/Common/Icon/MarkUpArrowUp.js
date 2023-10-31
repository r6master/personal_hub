import React from 'react';

function MarkUpArrowUp(props) {
    const { size,color } = props;

    //default data
    let iconSize = 32;
    let iconColor = 'black';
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
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <ellipse opacity="0.5" cx="16" cy="27.5" rx="7" ry="2.5" fill={iconColor} />
            <path
                d="M16.8496 10.6482C18.0487 10.6482 18.9753 11.6293 18.8935 12.8285L18.1033 24.8197C18.0216 26.0189 16.9859 27 15.7867 27C14.5875 27 13.5519 26.0189 13.4701 24.8197L12.6799 12.8285C12.5981 11.6293 13.5247 10.6482 14.7238 10.6482H16.8496Z"
                fill={iconColor}
            />
            <path
                d="M8.12863 13.9185C6.92945 13.9185 6.62967 13.2372 7.50186 12.365L14.2333 5.63359C15.0781 4.7888 16.4681 4.7888 17.3129 5.63359L24.0444 12.365C24.8892 13.2098 24.6168 13.9185 23.4176 13.9185H8.12863Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default MarkUpArrowUp;
