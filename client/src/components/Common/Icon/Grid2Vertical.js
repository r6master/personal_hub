import React from 'react';

function Grid2Vertical(props) {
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
                d="M3.5 3.5h7v17h-7v-17zM13.5 3.5h7v17h-7v-17z"
            />
        </svg>
    );
}

export default Grid2Vertical;
