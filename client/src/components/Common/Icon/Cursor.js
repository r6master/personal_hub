import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Cursor(props) {
    const { color, size } = props;

    //default data
    let iconColor = ColorTypes.WHITE;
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
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M10.3125 10.3125L6.8125 16.875L1.125 1.125L16.875 6.8125L10.3125 10.3125ZM10.3125 10.3125L16.4375 16.4375"
                stroke={iconColor}
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Cursor;
