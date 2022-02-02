import React from 'react';

function Link(props) {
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
                d="M8 12h8M9 8H7a4 4 0 100 8h2m6 0h2a4 4 0 000-8h-2"
            />
        </svg>
    );
}

export default Link;
