import React from 'react';

function Music(props) {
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
                d="M9 17.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zm0 0V6l11-3v13.5m0 0a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
            />
        </svg>
    );
}

export default Music;
