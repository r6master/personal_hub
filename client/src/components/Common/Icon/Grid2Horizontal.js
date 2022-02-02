import React from 'react';

function Grid2Horizontal(props) {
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
                d="M3.5 20.5v-7h17v7h-17zM3.5 10.5v-7h17v7h-17z"
            />
        </svg>
    );
}

export default Grid2Horizontal;
