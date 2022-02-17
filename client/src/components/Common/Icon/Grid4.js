import React from 'react';

function Grid4(props) {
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
                d="M3.5 3.5h7v7h-7v-7zM3.5 13.5h7v7h-7v-7zM13.5 3.5h7v7h-7v-7zM13.5 13.5h7v7h-7v-7z"
            />
        </svg>
    );
}

export default Grid4;
