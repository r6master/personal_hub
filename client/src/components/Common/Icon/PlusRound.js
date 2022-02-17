import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function PlusRound(props) {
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
                fill={iconColor}
                d="M12.75 8a.75.75 0 00-1.5 0h1.5zm-1.5 8a.75.75 0 001.5 0h-1.5zM8 11.25a.75.75 0 000 1.5v-1.5zm8 1.5a.75.75 0 000-1.5v1.5zM11.25 8v8h1.5V8h-1.5zM8 12.75h8v-1.5H8v1.5zm0-8h8v-1.5H8v1.5zM19.25 8v8h1.5V8h-1.5zM16 19.25H8v1.5h8v-1.5zM4.75 16V8h-1.5v8h1.5zM8 19.25A3.25 3.25 0 014.75 16h-1.5A4.75 4.75 0 008 20.75v-1.5zM19.25 16A3.25 3.25 0 0116 19.25v1.5A4.75 4.75 0 0020.75 16h-1.5zM16 4.75A3.25 3.25 0 0119.25 8h1.5A4.75 4.75 0 0016 3.25v1.5zm-8-1.5A4.75 4.75 0 003.25 8h1.5A3.25 3.25 0 018 4.75v-1.5z"
            />
        </svg>
    );
}

export default PlusRound;
