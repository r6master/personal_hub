import React from 'react';
import * as ColorTypes from '../Style/ColorType';
function EndSplit(props) {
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
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M6.4 5.6C5.95821 5.6 5.6 5.95821 5.6 6.4V17.6C5.6 18.0418 5.95821 18.4 6.4 18.4H17.6C18.0418 18.4 18.4 18.0418 18.4 17.6V6.4C18.4 5.95821 18.0418 5.6 17.6 5.6H6.4ZM6.4 4H17.6C18.9255 4 20 5.07447 20 6.4V17.6C20 18.9255 18.9255 20 17.6 20H6.4C5.07447 20 4 18.9255 4 17.6V6.4C4 5.07447 5.07447 4 6.4 4Z"
                fill={iconColor}
            />
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M12 4.8C12 4.35821 13.5672 4 15.5 4C17.4328 4 19 4.35821 19 4.8V19.2C19 19.6418 17.4328 20 15.5 20C13.5672 20 12 19.6418 12 19.2V4.8Z"
                fill={iconColor}
            />
        </svg>
    );
}

export default EndSplit;
