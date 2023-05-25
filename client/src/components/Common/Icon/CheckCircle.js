import React from 'react';

function CheckCircle(props) {
    const { color, size, strokeColor } = props;

    //default data
    let iconColor = '#3E7BFA';
    let iconSize = 32;
    let stroke = 'white';

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    if (strokeColor) {
        stroke = strokeColor;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect width={iconSize} height={iconSize} rx="16" fill={iconColor} />
            <path
                d="M21.3337 12.666L14.0004 19.9993L10.667 16.666"
                stroke={stroke}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default CheckCircle;
