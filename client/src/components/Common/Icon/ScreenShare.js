import React from 'react';

function ScreenShare(props) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                stroke={props.color}
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M12 16v4m0 0h4m-4 0H8m8-9.5H8m8 0l-3 3m3-3l-3-3M5 16h14a1 1 0 001-1V6a1 1 0 00-1-1H5a1 1 0 00-1 1v9a1 1 0 001 1z"
            />
        </svg>
    );
}

export default ScreenShare;
