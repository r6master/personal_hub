import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function CrossBold(props) {
    const { color, size } = props;

    //default data
    let iconColor = ColorTypes.BLACK;
    let iconSize = 10;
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
            viewBox="0 0 10 10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
                d="M2.5 2.5L5 4.99957L7.5 2.5L2.5 7.5L5.00021 5L7.5 7.5"
                stroke={iconColor}
                strokeLinecap="round"
                strokeLinejoin="round" />
        </svg>
    );
}

export default CrossBold;
