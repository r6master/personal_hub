import React from 'react';

function MessageSquare(props) {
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
                d="M20 4H4v12h3v5l5-5h8V4z"
            />
        </svg>
    );
}

export default MessageSquare;
