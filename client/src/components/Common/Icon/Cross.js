import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Cross(props) {
    const { color, size } = props;

    //default data
    let iconColor = ColorTypes.GRAY;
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
            xmlns="http://www.w3.org/2000/svg">
            <path
                d="M6 6L12 11.999L18 6L6 18L12.0005 12L18 18"
                stroke={iconColor}
                strokeLinecap="round"
                strokeLinejoin="round" />
        </svg>
    );
}

export default Cross;
