import React from 'react';

function CrossSmall(props) {
    const { color, size, width } = props;

    //default data
    let iconColor = 'white';
    let iconSize = 24;
    let iconWidth = 1.5;
    // let iconFill = 'none';

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    if (width) {
        iconWidth = width;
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
                d="M16 8L8 16M8.00003 8L16 16"
                stroke={iconColor}
                strokeWidth={iconWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default CrossSmall;
