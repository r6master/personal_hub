import React from 'react';

function Map(props) {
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
                d="M9 5L3 3v16l6 2M9 5l6-2M9 5v16m6-18l6 2v16l-6-2m0-16v16m0 0l-6 2"
            />
        </svg>
    );
}

export default Map;
