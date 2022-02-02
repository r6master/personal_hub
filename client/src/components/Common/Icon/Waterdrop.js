import React from 'react';

function Waterdrop(props) {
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
                d="M11.5 16.5A2.5 2.5 0 019 14m-4 0c0-3.418 2.582-8 7-11 4.418 3 7 7.582 7 11 0 4.418-3.582 7-7 7s-7-2.582-7-7z"
            />
        </svg>
    );
}

export default Waterdrop;
