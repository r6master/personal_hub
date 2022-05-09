import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function ChevronRight(props) {
    const { color, size } = props;

    //default data
    let iconColor = ColorTypes.BLACK;
    let iconSize = 24;

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={iconSize}
            height={iconSize}
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                stroke={iconColor}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M9 20l8-8-8-8"
            />
        </svg>
    );
}

export default ChevronRight;
