import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Wand(props) {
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
            viewBox="0 0 23 23"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M21.3333 21.3333L12 12M8.5 3.83333V1.5M8.5 15.5V13.1667M3.83333 8.5H1.5M15.5 8.5H13.1667M5.58335 5.58335L3.10848 3.10848M5.58337 11.4167L3.1085 13.8916M13.8916 3.10844L11.4167 5.58331"
                stroke={iconColor}
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Wand;
