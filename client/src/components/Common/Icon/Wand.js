import React from 'react';

function Wand(props) {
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
                d="M20 20l-8-8M9 5V3m0 12v-2M5 9H3m12 0h-2M6.5 6.5L4.379 4.379M6.5 11.5l-2.121 2.121M13.62 4.38L11.5 6.5"
            />
        </svg>
    );
}

export default Wand;
