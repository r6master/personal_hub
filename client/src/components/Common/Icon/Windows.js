import React from 'react';

function Windows(props) {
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
                d="M10 9V4a1 1 0 011-1h9a1 1 0 011 1v7a1 1 0 01-1 1H3m18-6H10M4 20h12a1 1 0 001-1v-9a1 1 0 00-1-1H4a1 1 0 00-1 1v9a1 1 0 001 1z"
            />
        </svg>
    );
}

export default Windows;
