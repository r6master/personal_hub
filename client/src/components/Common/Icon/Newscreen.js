import React from 'react';

function Newscreen(props) {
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
                d="M20 4L10 14M20 4v6m0-6h-6m-4 0H4v16h16v-6"
            />
        </svg>
    );
}

export default Newscreen;
