import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function ChevronBoldLeft(props) {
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
            width={iconSize}
            height={iconSize}
            viewBox="0 0 9 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M7.33333 1.16667L1.5 7L7.33333 12.8333"
                stroke={iconColor}
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default ChevronBoldLeft;
