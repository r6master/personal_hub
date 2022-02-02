import React from 'react';

function Cast(props) {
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
                d="M3 15.05a5 5 0 013.9 3.9M3 11a9 9 0 017.95 7.95m-7.95 0h.01M3 8V5h18v14h-7"
            />
        </svg>
    );
}

export default Cast;
