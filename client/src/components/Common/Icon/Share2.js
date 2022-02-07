import React from 'react';

function Share2(props) {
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
                d="M20 11v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7m8-8v12m0-12l4 4m-4-4L8 7"
            />
        </svg>
    );
}

export default Share2;
