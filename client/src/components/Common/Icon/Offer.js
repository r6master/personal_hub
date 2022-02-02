import React from 'react';

function Offer(props) {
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
                d="M8 16l8-8m5 4a9 9 0 11-18 0 9 9 0 0118 0zM11 9a2 2 0 11-4 0 2 2 0 014 0zm6 6a2 2 0 11-4 0 2 2 0 014 0z"
            />
        </svg>
    );
}

export default Offer;
