import React from 'react';

function Air(props) {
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
                d="M5 9h11.5a2.5 2.5 0 000-5M4 15h12a2 2 0 110 4m-9-7h8"
            />
        </svg>
    );
}

export default Air;
