import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function ContentCut(props) {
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
            viewBox="0 0 24 25"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M5.5 9.5C4.11929 9.5 3 8.38071 3 7C3 5.61929 4.11929 4.5 5.5 4.5C6.88071 4.5 8 5.61929 8 7C8 8.38071 6.88071 9.5 5.5 9.5ZM5.5 9.5L21 17.5M5.5 15.5C4.11929 15.5 3 16.6193 3 18C3 19.3807 4.11929 20.5 5.5 20.5C6.88071 20.5 8 19.3807 8 18C8 16.6193 6.88071 15.5 5.5 15.5ZM5.5 15.5L21 7.5"
                stroke={iconColor}
                strokeWidth="1.5"
                strokeLinecap='round'
                strokeLinejoin='round'
            />
        </svg>
    );
}

export default ContentCut;
