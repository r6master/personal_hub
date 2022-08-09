import React from 'react';

function Save(props) {
    const { color, size } = props;

    //default data
    let iconColor = '#12273D';
    let iconSize = 32;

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
                stroke={iconColor}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M15 20v-5H9v5M20 9.828V18a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h8.172a2 2 0 011.414.586l3.828 3.828A2 2 0 0120 9.828z"
            />
        </svg>
    );
}

export default Save;
