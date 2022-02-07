import React from 'react';

function Medkit(props) {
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
                d="M15 7V5a2 2 0 00-2-2h-2a2 2 0 00-2 2v2m3 3v7m-3.5-3.5h7M6 20h12a2 2 0 002-2V9a2 2 0 00-2-2H6a2 2 0 00-2 2v9a2 2 0 002 2z"
            />
        </svg>
    );
}

export default Medkit;
