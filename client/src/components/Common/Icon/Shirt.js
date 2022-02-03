import React from 'react';

function Shirt(props) {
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
                stroke-linecap="square"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M3 7l3-3h3a3 3 0 006 0h3l3 3-.5 5-2.5-1.5V20H6v-9.5L3.5 12 3 7z"
            />
        </svg>
    );
}

export default Shirt;
