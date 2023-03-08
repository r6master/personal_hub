import React from 'react';

function ScreenShare(props) {
    const { size, color } = props;

    let iconSize = 24;
    let iconColor = 'black';

    if (size) iconSize = size;
    if (color) iconColor = color;

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={iconSize}
            height={iconSize}
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                stroke={iconColor}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.2"
                d="M12 16.5V20.5M12 20.5H16M12 20.5H8M16 11L8 11M16 11L13 14M16 11L13 8M5 16.5H19C19.5523 16.5 20 16.0523 20 15.5V6.5C20 5.94772 19.5523 5.5 19 5.5H5C4.44772 5.5 4 5.94771 4 6.5V15.5C4 16.0523 4.44772 16.5 5 16.5Z"
            />
        </svg>
    );
}

export default ScreenShare;
