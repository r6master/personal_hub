import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function ArrowUp(props) {
    const { color, size, fill } = props;

     //default data
     let iconColor = ColorTypes.BLACK;
     let iconSize = 24;
     let iconFill = 'none';
 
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
            xmlns="http://www.w3.org/2000/svg"
            width={iconSize}
            height={iconSize}
            fill={iconFill}
            viewBox="0 0 24 24"
        >
            <path
                stroke={iconColor}
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M12 4v16m0-16l6 6m-6-6l-6 6"
            />
        </svg>
    );
}

export default ArrowUp;
