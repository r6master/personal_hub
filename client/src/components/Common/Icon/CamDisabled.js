import React from 'react';

function camDisabled(props) {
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
                d="M10 5.5h5a1 1 0 011 1v5m-13-4v10a1 1 0 001 1h10M16 9l5-2v9.5M3 3l18 18"
            />
        </svg>
    );
}

export default camDisabled;
