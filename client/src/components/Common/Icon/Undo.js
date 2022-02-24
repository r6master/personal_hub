import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Undo(props) {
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
                d="M1.5 1.5V8.5M1.5 8.5H8.5M1.5 8.5L4.58033 5.73578C6.19151 4.12744 8.28179 3.08625 10.5362 2.76909C12.7906 2.45192 15.0871 2.87597 17.0795 3.97734C19.072 5.07871 20.6525 6.79773 21.5829 8.87539"
                stroke={iconColor}
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Undo;
