import React from 'react';

function FilledCrossCircle(props) {
    const { BGColor, color, size } = props;

    //default data
    let iconColor = 'white';
    let iconBGColor = '#B2B2B2';
    let iconSize = 16;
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
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle cx="8" cy="8" r="7" fill={iconBGColor} />
            <path
                d="M10.3333 5.6665L5.66663 10.3332M5.66664 5.6665L10.3333 10.3332"
                stroke={iconColor}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default FilledCrossCircle;
