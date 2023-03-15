import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Camera(props) {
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
            viewBox={`0 0 ${iconSize} ${iconSize}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M12.5 16C14.1569 16 15.5 14.6569 15.5 13C15.5 11.3431 14.1569 10 12.5 10C10.8431 10 9.5 11.3431 9.5 13C9.5 14.6569 10.8431 16 12.5 16Z" stroke={iconColor} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M3.5 9C3.5 7.89543 4.39543 7 5.5 7H8C8.55228 7 9 6.55228 9 6C9 5.44772 9.44772 5 10 5H15C15.5523 5 16 5.44772 16 6C16 6.55228 16.4477 7 17 7H19.5C20.6046 7 21.5 7.89543 21.5 9V17C21.5 18.1046 20.6046 19 19.5 19H5.5C4.39543 19 3.5 18.1046 3.5 17V9Z" stroke={iconColor} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
    );
}

export default Camera;
