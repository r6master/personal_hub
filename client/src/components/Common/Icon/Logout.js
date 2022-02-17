import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Logout(props) {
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
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4M3 12h12M3 12l4-4m-4 4l4 4"
            />
        </svg>
    );
}

export default Logout;
