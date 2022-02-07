import React from 'react';

function FullScreen(props) {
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
                d="M20 10V4h-6M4 14v6h6m0-16H4v6m10 10h6v-6"
            />
        </svg>
    );
}

export default FullScreen;
