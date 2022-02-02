import React from 'react';

function Print(props) {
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
                d="M8 18H4V9h16v9h-4m0-9V4a1 1 0 00-1-1H9a1 1 0 00-1 1v5m0 6h8v6H8v-6z"
            />
        </svg>
    );
}

export default Print;
