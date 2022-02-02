import React from 'react';

function Sun(props) {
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
                d="M3 12h2m14 0h2m-9-9v2m0 14v2M5 5l2 2m10 10l2 2M5 19l2-2M17 7l2-2m-4 7a3 3 0 11-6 0 3 3 0 016 0z"
            />
        </svg>
    );
}

export default Sun;
