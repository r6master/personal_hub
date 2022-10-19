import React from 'react';

function Filter3(props) {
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
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M4 4l5 8v6l6 3v-9l5-8H4z"
            />
        </svg>
    );
}

export default Filter3;
