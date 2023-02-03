import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function CrossSmall2(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#838D99';
    let iconSize = 24;
    // let iconFill = 'none';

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
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M10.6668 5.33301L5.3335 10.6664M5.33351 5.33301L10.6669 10.6664"
                stroke={iconColor}
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default CrossSmall2;
