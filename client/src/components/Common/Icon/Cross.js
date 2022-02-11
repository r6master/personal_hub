import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Cross(props) {
    const { color, size, fill } = props;

    //default data
    let iconColor = ColorTypes.GRAY;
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
            width={iconSize}
            height={iconSize}
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M1 1L7 6.99896L13 1L1 13L7.0005 7L13 13"
                stroke={iconColor}
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Cross;
