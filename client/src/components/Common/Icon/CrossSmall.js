import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function CrossSmall(props) {
    const { color, size } = props;

    //default data
    let iconColor = 'white';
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
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M16 8L8 16M8.00003 8L16 16"
                stroke={iconColor}
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default CrossSmall;
