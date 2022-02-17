import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function UserPlus(props) {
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
            xmlns="http://www.w3.org/2000/svg"
            width={iconSize}
            height={iconSize}
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                stroke={iconColor}
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M20 8v6m-3-3h6m-7-4a4 4 0 11-8 0 4 4 0 018 0z"
            />
        </svg>
    );
}

export default UserPlus;
