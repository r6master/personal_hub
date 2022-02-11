import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function Refresh(props) {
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
                d="M3 3v6m0 0h6M3 9l2.64-2.37a9 9 0 0114.574 2.692M21 21v-6m0 0h-6m6 0l-2.64 2.37a9 9 0 01-14.574-2.692"
            />
        </svg>
    );
}

export default Refresh;
