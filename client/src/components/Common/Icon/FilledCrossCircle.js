import React from 'react';

function FilledCrossCircle(props) {
    const { BGColor, color, size } = props;

    //default data
    let iconColor = 'white';
    let iconBGColor = '#B8BEC5';
    let iconSize = 24;
    // let iconFill = 'none';

    if (BGColor) {
        iconBGColor = BGColor;
    }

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
            <circle cx="12.0002" cy="11.9999" r="8" fill={iconBGColor} />
            <path
                d="M14.6668 9.33313L9.3335 14.6665M9.33351 9.33313L14.6668 14.6665"
                stroke={iconColor}
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default FilledCrossCircle;
