import React from 'react';

function Stopwatch(props) {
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
                d="M10 3h4m-2 7v3.5l2 2m5.5-2a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0z"
            />
        </svg>
    );
}

export default Stopwatch;
