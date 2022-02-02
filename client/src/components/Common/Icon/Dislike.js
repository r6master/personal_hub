import React from 'react';

function Dislike(props) {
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
                d="M8 14H4V4h4m0 10V4m0 10l5.196 6.061a2 2 0 002.003.64l.048-.013a2 2 0 001.179-3.05L14 14h4.56a2 2 0 001.962-2.392l-1.2-6A2 2 0 0017.36 4H8"
            />
        </svg>
    );
}

export default Dislike;
