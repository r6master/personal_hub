import React from 'react';

function Pin2(props) {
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
                d="M11 13l-7 7M16 4l4 4-5 9-8-8 9-5z"
            />
        </svg>
    );
}

export default Pin2;
