import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function EmptyCrown(props) {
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
            viewBox="0 0 20 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M1 13V1L5.5 5.36364L10 1L14.5 5.36364L19 1V13H1Z"
                stroke={iconColor}
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-dasharray="3 3"
            />
        </svg>
    );
}

export default EmptyCrown;
