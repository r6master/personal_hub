import React from 'react';

function FastBackward(props) {
    const { color, width, height } = props;

    //default data
    let iconColor = 'white';
    let iconWidth = 24;
    let iconHeight = 24;

    if (color) {
        iconColor = color;
    }

    if (width) {
        iconWidth = width;
    }
    if (height) {
        iconHeight = height;
    }

    return (
        <svg
            width={iconWidth}
            height={iconHeight}
            viewBox="0 0 158 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M158 30L116 0V60L158 30Z" fill={iconColor} />
            <path opacity="0.7" d="M100 30L58 0V60L100 30Z" fill={iconColor} />
            <path opacity="0.3" d="M42 30L0 0V60L42 30Z" fill={iconColor} />
        </svg>
    );
}

export default FastBackward;
