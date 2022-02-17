import React from 'react';

function MessageSquareLines(props) {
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
                d="M8 8h8m-8 4h5M4 4h16v12h-8l-5 5v-5H4V4z"
            />
        </svg>
    );
}

export default MessageSquareLines;
