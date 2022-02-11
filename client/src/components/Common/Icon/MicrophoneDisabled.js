import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function MicrophoneDisabled(props) {
    const { color, diagonalColor, size } = props;

    //default data
    let iconColor = ColorTypes.BLACK;
    let iconDiagonalColor = ColorTypes.BLACK;
    let iconSize = 24;

    if (color) {
        iconColor = color;
    }

    if (diagonalColor) {
        iconDiagonalColor = diagonalColor;
    }

    if (size) {
        iconSize = size;
    }
    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 16 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M1 2.5L15 16.5"
                stroke={iconDiagonalColor}
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
            <path
                d="M10.5 7.75V4C10.5 2.61929 9.38071 1.5 8 1.5C6.91148 1.5 5.98545 2.19567 5.64225 3.16667M8 14C5.23858 14 3 11.7614 3 9M8 14C8.43162 14 8.85048 13.9453 9.25 13.8425M8 14V16.5M13 9C13 9.43162 12.9453 9.85048 12.8425 10.25M8 16.5H10.5M8 16.5H5.5"
                stroke={iconColor}
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default MicrophoneDisabled;
