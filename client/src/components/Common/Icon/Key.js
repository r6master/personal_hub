import React from 'react';

function Key(props) {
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
                d="M11.691 12.309L21.002 3M18 6l2 2-3 3-2-2m-2 6.5A4.501 4.501 0 118.499 11 4.502 4.502 0 0113 15.5z"
            />
        </svg>
    );
}

export default Key;
