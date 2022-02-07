import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Plus(props) {
    const { color, size, fill } = props;

    //default data
    let iconColor = ColorTypes.BLACK;
    let iconSize = 24;
    let iconFill = 'none';

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    if (fill) {
        iconFill = fill;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 36 35"
            fill={iconFill}
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M18.0005 7.44434L18.0013 17.399L27.956 17.3999H8.04492L18.0009 17.4003L18.0005 27.3554V7.44434Z"
                stroke={iconColor}
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Plus;
