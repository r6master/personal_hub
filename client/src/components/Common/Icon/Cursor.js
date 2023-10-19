

import React from 'react';
// import * as ColorTypes from '../Style/ColorType';

function Cursor(props) {
    const { color, size } = props;

    //default data
    let iconColor = "#2D9BF0";
    let iconSize = 24;
    // let iconFill = 'none';

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg fill="#000000" width={iconSize} height={iconSize} viewBox="0 0 24 24" id="cursor-up-left" xmlns="http://www.w3.org/2000/svg" class="icon flat-color"><path id="primary" d="M20.8,9.4,4.87,2.18A2,2,0,0,0,2.18,4.87h0L9.4,20.8A2,2,0,0,0,11.27,22h.25a2.26,2.26,0,0,0,2-1.8l1.13-5.58,5.58-1.13a2.26,2.26,0,0,0,1.8-2A2,2,0,0,0,20.8,9.4Z" fill={iconColor}></path></svg>

    );
}

export default Cursor;
