import React from 'react';

function Cloud(props) {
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
                d="M7 11v-1a5 5 0 0110 0v1a4 4 0 010 8M7 11a4 4 0 000 8m0-8c1.014 0 1.94.378 2.646 1"
            />
        </svg>
    );
}

export default Cloud;
