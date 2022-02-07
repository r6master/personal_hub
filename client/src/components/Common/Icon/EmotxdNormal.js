import React from 'react';

function EmotxdNormal(props) {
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
                d="M9 9h.01M15 9h.01M8 15h8m5-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
        </svg>
    );
}

export default EmotxdNormal;
