import React from 'react';

function Headphones(props) {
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
                d="M3 21v-9a9 9 0 0118 0v9M3 21h3a2 2 0 002-2v-3a2 2 0 00-2-2H3v7zm18 0h-3a2 2 0 01-2-2v-3a2 2 0 012-2h3v7z"
            />
        </svg>
    );
}

export default Headphones;
