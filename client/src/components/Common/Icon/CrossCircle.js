import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function CrossCircle(props) {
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
            xmlns="http://www.w3.org/2000/svg"
            width={iconSize}
            height={iconSize}
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                fill={iconColor}
                d="M15.53 9.53a.75.75 0 10-1.06-1.06l1.06 1.06zm-7.06 4.94a.75.75 0 101.06 1.06l-1.06-1.06zm1.06-6a.75.75 0 00-1.06 1.06l1.06-1.06zm4.94 7.06a.75.75 0 001.06-1.06l-1.06 1.06zm0-7.06l-6 6 1.06 1.06 6-6-1.06-1.06zm-6 1.06l6 6 1.06-1.06-6-6-1.06 1.06zM20.25 12A8.25 8.25 0 0112 20.25v1.5c5.385 0 9.75-4.365 9.75-9.75h-1.5zM12 20.25A8.25 8.25 0 013.75 12h-1.5c0 5.385 4.365 9.75 9.75 9.75v-1.5zM3.75 12A8.25 8.25 0 0112 3.75v-1.5c-5.385 0-9.75 4.365-9.75 9.75h1.5zM12 3.75A8.25 8.25 0 0120.25 12h1.5c0-5.385-4.365-9.75-9.75-9.75v1.5z"
            />
        </svg>
    );
}

export default CrossCircle;
