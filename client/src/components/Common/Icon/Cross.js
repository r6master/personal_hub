import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Cross(props) {
    const { color, size, fill } = props;

    //default data
    let iconColor = ColorTypes.BLACK;
    let iconSize = 24;
    let iconFill = 'none';

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    if (fill) {
        iconFill = fill;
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
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M19 5L5 19M5 5l14 14"
            />
        </svg>
    );
}

export default Cross;
