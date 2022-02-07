import React from 'react';

function Umbrella2(props) {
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
                d="M12 12v9m0-9l-2-1-2 1-2-1-2 1a8 8 0 018-8m0 8l2-1 2 1 2-1 2 1a8 8 0 00-8-8m0-1v1"
            />
        </svg>
    );
}

export default Umbrella2;
