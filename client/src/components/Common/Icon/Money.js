import React from 'react';

function Money(props) {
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
                d="M18 9.5v5m-12-5v5M4 17h16a1 1 0 001-1V8a1 1 0 00-1-1H4a1 1 0 00-1 1v8a1 1 0 001 1zm10.5-5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
            />
        </svg>
    );
}

export default Money;
