import React from 'react';

function Master(props) {
    const { size } = props;

    //default data
    let iconSize = 24;

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle cx="8" cy="8" r="8" fill="#3E7BFA" />
            <path
                d="M4.66669 10.9166H11.3334M4.66669 5.08331V9.66665H11.3334V5.08331L9.66669 6.74998L8.00002 5.08331L6.33335 6.74998L4.66669 5.08331Z"
                stroke="white"
                stroke-width="0.6"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Master;
