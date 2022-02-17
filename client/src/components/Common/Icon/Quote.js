import React from 'react';

function Quote(props) {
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
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M3 10.5A3.5 3.5 0 006.5 14l3.5 3.5v-7a3.5 3.5 0 10-7 0zM13 10.5a3.5 3.5 0 003.5 3.5l3.5 3.5v-7a3.5 3.5 0 10-7 0z"
            />
        </svg>
    );
}

export default Quote;
