import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Text(props) {
    const { color, BGColor, size } = props;

    //default data
    let iconColor = ColorTypes.BLACK;
    let iconBGColor = ColorTypes.WHITE;
    let iconSize = 24;

    if (color) {
        iconColor = color;
    }

    if (BGColor) {
        iconBGColor = BGColor;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 33 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M7.81543 10.9609V9.10772C7.81543 7.93676 8.76237 7 9.92315 7H24.7077C25.8787 7 26.8154 7.94695 26.8154 9.10772V10.9609M17.3154 24.7578V7.84512M13.3036 24.7578H21.3272"
                stroke={iconColor}
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Text;
