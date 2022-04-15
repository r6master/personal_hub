import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function InvitationCircle(props) {
    const { bgColor, color, size, fill } = props;

    //default data
    let BGColor = ColorTypes.WHITE;
    let iconColor = ColorTypes.BLACK;
    let iconSize = 24;
    let iconFill = 'none';

    if (bgColor) {
        BGColor = bgColor;
    }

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
            viewBox="0 0 34 34"
            fill={iconFill}
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle cx="17" cy="17" r="17" fill={BGColor} />
            <path
                d="M9 11L17 18L25 11V23H9V11H25"
                stroke={iconColor}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                opacity="0.5"
                d="M19 21H23"
                stroke={iconColor}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default InvitationCircle;
