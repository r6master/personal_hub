import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Redo(props) {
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
            viewBox="0 0 23 10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M21.5 1.5V8.5M21.5 8.5H14.5M21.5 8.5L18.4197 5.73578C16.8085 4.12744 14.7183 3.08625 12.4638 2.76909C10.2094 2.45192 7.91297 2.87597 5.92052 3.97734C3.92807 5.07871 2.34756 6.79773 1.41711 8.87539"
                stroke={iconColor}
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Redo;
