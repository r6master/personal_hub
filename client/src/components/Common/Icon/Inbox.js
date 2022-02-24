import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Inbox(props) {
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
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M2.75 9.76149V15.2615C2.75 16.274 3.57081 17.0948 4.58333 17.0948H17.4167C18.4292 17.0948 19.25 16.274 19.25 15.2615V9.76149M2.75 9.76149L5.20719 6.19608C5.25352 6.12884 5.28906 6.05488 5.32768 5.98293C5.48572 5.68848 5.79455 5.50005 6.13525 5.50005H15.8647C16.2054 5.50005 16.5143 5.68848 16.6723 5.98293C16.7109 6.05488 16.7465 6.12884 16.7928 6.19608L19.25 9.76149M2.75 9.76149H7.79167L9.16667 12.5115H12.8333L14.6667 9.76149H19.25"
                stroke={iconColor}
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Inbox;
