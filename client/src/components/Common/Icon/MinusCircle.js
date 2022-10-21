import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function MinusCircle(props) {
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
                d="M6.85181 10.1C6.35475 10.1 5.95181 10.5029 5.95181 11C5.95181 11.497 6.35475 11.9 6.85181 11.9V10.1ZM15.1481 11.9C15.6452 11.9 16.0481 11.497 16.0481 11C16.0481 10.5029 15.6452 10.1 15.1481 10.1V11.9ZM6.85181 11.9H15.1481V10.1H6.85181V11.9ZM19.4333 11C19.4333 15.6576 15.6576 19.4333 11 19.4333V21.2333C16.6517 21.2333 21.2333 16.6517 21.2333 11H19.4333ZM11 19.4333C6.34236 19.4333 2.56663 15.6576 2.56663 11H0.766626C0.766626 16.6517 5.34824 21.2333 11 21.2333V19.4333ZM2.56663 11C2.56663 6.34236 6.34236 2.56663 11 2.56663V0.766626C5.34824 0.766626 0.766626 5.34824 0.766626 11H2.56663ZM11 2.56663C15.6576 2.56663 19.4333 6.34236 19.4333 11H21.2333C21.2333 5.34824 16.6517 0.766626 11 0.766626V2.56663Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default MinusCircle;
