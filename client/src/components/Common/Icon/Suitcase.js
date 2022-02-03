import React from 'react';

function Suitcase(props) {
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
                d="M20 10v8a2 2 0 01-2 2H6a2 2 0 01-2-2v-8m11-4V5a2 2 0 00-2-2h-2a2 2 0 00-2 2v1m3 6v4m-6-2h12a2 2 0 002-2V8a2 2 0 00-2-2H6a2 2 0 00-2 2v4a2 2 0 002 2z"
            />
        </svg>
    );
}

export default Suitcase;
