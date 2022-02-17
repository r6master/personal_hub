import React from 'react';

function MessageCircleLines(props) {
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
                d="M8 9.5h7m-7 4h5m-10-2a8.38 8.38 0 00.9 3.8 8.5 8.5 0 007.6 4.7 8.379 8.379 0 003.8-.9L21 21l-1.9-5.7a8.379 8.379 0 00.9-3.8 8.5 8.5 0 00-4.7-7.6 8.38 8.38 0 00-3.8-.9H11a8.48 8.48 0 00-8 8v.5z"
            />
        </svg>
    );
}

export default MessageCircleLines;
