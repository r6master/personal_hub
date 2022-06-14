import React from 'react';
import * as ColorTypes from '../Style/ColorType';

function AllRemove(props) {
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
            viewBox="0 0 26 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M3.57422 2.5238V8.80952M3.57422 8.80952H9.85993M3.57422 8.80952L6.34028 6.32736C7.78705 4.88314 9.66403 3.94819 11.6884 3.66339C13.7128 3.37859 15.7749 3.75937 17.564 4.74835C19.3532 5.73734 20.7724 7.28095 21.6079 9.14661C22.4434 11.0123 22.6499 13.0989 22.1963 15.0921C21.7427 17.0853 20.6535 18.8771 19.0929 20.1976C17.5323 21.518 15.5849 22.2955 13.5439 22.413C11.503 22.5304 9.47914 21.9815 7.77735 20.8488C6.07556 19.7161 4.78801 18.0611 4.10869 16.1331"
                stroke={iconColor}
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default AllRemove;
