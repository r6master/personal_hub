import React from 'react';

function Crown1(props) {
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
                d="M4 19h16M4 5v11h16V5l-4 4-4-4-4 4-4-4z"
            />
        </svg>
    );
}

export default Crown1;
