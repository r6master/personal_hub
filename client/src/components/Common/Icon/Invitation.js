import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Invitation(props) {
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
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M2.625 4.125L7.93934 9.43934C8.52513 10.0251 9.47487 10.0251 10.0607 9.43934L15.375 4.125M3 14.25H15C15.4142 14.25 15.75 13.9142 15.75 13.5V4.5C15.75 4.08579 15.4142 3.75 15 3.75H3C2.58579 3.75 2.25 4.08579 2.25 4.5V13.5C2.25 13.9142 2.58579 14.25 3 14.25Z"
                stroke={iconColor}
                stroke-width="1.2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Invitation;
