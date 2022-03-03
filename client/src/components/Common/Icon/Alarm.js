import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Alarm(props) {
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
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M5 12.0608C5 8.19485 8.13401 5.06084 12 5.06084V5.06084V4V5.06084V5.06084C15.866 5.06084 19 8.19485 19 12.0608V18H10.5183H13.4525V20H10.5183V18H5L5 12.0608Z"
                stroke={iconColor}
                stroke-linecap="round"
                stroke-linejoin="round"
            />
            <path
                opacity="0.3"
                d="M12 7V7C9.23858 7 7 9.23858 7 12V13"
                stroke={iconColor}
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Alarm;
