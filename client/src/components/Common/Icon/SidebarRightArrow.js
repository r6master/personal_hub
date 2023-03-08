import React from 'react';

function SidebarRightArrow(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#2D3E60';
    let iconSize = 32;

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
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                d="M10.627 2.66667V29.3333M29.2936 20V12C29.2936 5.33334 26.627 2.66667 19.9603 2.66667H11.9603C5.29362 2.66667 2.62695 5.33334 2.62695 12V20C2.62695 26.6667 5.29362 29.3333 11.9603 29.3333H19.9603C26.627 29.3333 29.2936 26.6667 29.2936 20Z"
                stroke={iconColor}
            />
            <path
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                d="M16.5476 12.5867L19.9609 16L16.5476 19.4133"
                stroke={iconColor}
            />
        </svg>
    );
}

export default SidebarRightArrow;
