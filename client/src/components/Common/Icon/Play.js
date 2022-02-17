import React from 'react';

function Play(props) {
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
                d="M8 6v12l10-6L8 6z"
            />
        </svg>
    );
}

export default Play;
