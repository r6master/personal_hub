import React from 'react';

function SidebarLeftArrow(props) {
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
                d="M10.6265 2.66663V29.3333M29.2931 20V12C29.2931 5.33329 26.6265 2.66663 19.9598 2.66663H11.9598C5.29313 2.66663 2.62646 5.33329 2.62646 12V20C2.62646 26.6666 5.29313 29.3333 11.9598 29.3333H19.9598C26.6265 29.3333 29.2931 26.6666 29.2931 20Z"
                stroke={iconColor}
            />
            <path
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                d="M19.9602 12.5867L16.5469 16L19.9602 19.4133"
                stroke={iconColor}
            />
        </svg>
    );
}

export default SidebarLeftArrow;
