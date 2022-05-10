import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function SpeakerDisabled(props) {
    const { color, diagonalColor, size } = props;

    //default data
    let iconColor = ColorTypes.BLACK;
    let iconDiagonalColor = ColorTypes.BLACK;
    let iconSize = 24;

    if (color) {
        iconColor = color;
    }

    if (diagonalColor) {
        iconDiagonalColor = diagonalColor;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 17 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M9.83333 6.08333V1.5L7.33333 3.58333M9.83333 13.5833V16.5L4.83333 12.3333H3.16667C2.24619 12.3333 1.5 11.5871 1.5 10.6667V7.33333C1.5 6.71643 1.83517 6.17781 2.33333 5.88964"
                stroke={iconColor}
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M1.5 1.5L15.5 15.5"
                stroke={iconDiagonalColor}
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default SpeakerDisabled;
