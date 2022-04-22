import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function ListIcon(props) {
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
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M1 17L1 10.4118L17 10.4118V17H1Z"
                stroke={iconColor}
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
            <path
                d="M1 7.58824L1 1L17 1V7.58823L1 7.58824Z"
                stroke={iconColor}
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default ListIcon;
