import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function WarningCircle(props) {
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
            xmlns="http://www.w3.org/2000/svg"
            width={iconSize}
            height={iconSize}
            fill={iconFill}
            viewBox="0 0 24 24"
        >
            <path
                fill={iconColor}
                d="M12.75 7a.75.75 0 00-1.5 0h1.5zm-1.5 7a.75.75 0 001.5 0h-1.5zm1.5 2.99a.75.75 0 00-1.5 0h1.5zm-1.5.01a.75.75 0 001.5 0h-1.5zm0-10v7h1.5V7h-1.5zm0 9.99V17h1.5v-.01h-1.5zm9-4.99A8.25 8.25 0 0112 20.25v1.5c5.385 0 9.75-4.365 9.75-9.75h-1.5zM12 20.25A8.25 8.25 0 013.75 12h-1.5c0 5.385 4.365 9.75 9.75 9.75v-1.5zM3.75 12A8.25 8.25 0 0112 3.75v-1.5c-5.385 0-9.75 4.365-9.75 9.75h1.5zM12 3.75A8.25 8.25 0 0120.25 12h1.5c0-5.385-4.365-9.75-9.75-9.75v1.5z"
            />
        </svg>
    );
}

export default WarningCircle;
