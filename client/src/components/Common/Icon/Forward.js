import React from 'react';

function Forward(props) {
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
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M10 13.8L3 18V6l7 4.2m0 7.8V6l9 6-9 6z"
            />
        </svg>
    );
}

export default Forward;
