import React from 'react';

function TreeUnCheck(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#3E7BFA';
    let iconSize = 18;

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
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect x="1" y="0.802734" width={iconSize} height={iconSize} rx="4" stroke={iconColor} />
        </svg>
    );
}

export default TreeUnCheck;
