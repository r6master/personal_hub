import React from 'react';

function ScreenDisabled(props) {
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
                d="M20 15V6a1 1 0 00-1-1H9.5M4 8.5V15a1 1 0 001 1h7v4m0 0h4m-4 0H8M3 3l18 18"
            />
        </svg>
    );
}

export default ScreenDisabled;
