import React from 'react';

function TreeCheck(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#3E7BFA';
    let iconSize = 20;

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
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect
                x="2.75"
                y="2.75"
                width="14.5"
                height="14.5"
                rx="3.25"
                fill="white"
                stroke="#B2B2B2"
                stroke-width="1.5"
            />
        </svg>
    );
}

export default TreeCheck;
