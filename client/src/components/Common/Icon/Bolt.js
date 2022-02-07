import React from 'react';

function Bolt(props) {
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
                d="M16 4H9l-3 9h4l-2 8 11-11h-5.4L16 4z"
            />
        </svg>
    );
}

export default Bolt;
