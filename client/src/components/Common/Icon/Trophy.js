import React from 'react';

function Trophy(props) {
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
                d="M8 21h8m-4 0v-4m0 0a5 5 0 01-5-5V4h10v8a5 5 0 01-5 5zm5-11h1.5a2.5 2.5 0 010 5H17M7 11H5.5a2.5 2.5 0 010-5H7"
            />
        </svg>
    );
}

export default Trophy;
