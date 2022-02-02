import React from 'react';

function Download(props) {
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
                d="M20 14v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4m8 1V3m0 12l-4-4m4 4l4-4"
            />
        </svg>
    );
}

export default Download;
