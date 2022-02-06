import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Filter2(props) {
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
            fill={iconFill}
            viewBox="0 0 24 24"
        >
            <path
                stroke={iconColor}
                stroke-linecap="round"
                stroke-width="1.5"
                d="M14 5a2 2 0 10-4 0m4 0a2 2 0 11-4 0m4 0h6M10 5H4m12 7a2 2 0 104 0 2 2 0 00-4 0zm0 0H4m4 7a2 2 0 10-4 0 2 2 0 004 0zm0 0h12"
            />
        </svg>
    );
}

export default Filter2;
