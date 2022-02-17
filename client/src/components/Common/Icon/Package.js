import React from 'react';

function Package(props) {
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
                d="M19 9v11H5V9m14 0H5m14 0a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v3a1 1 0 001 1m5 4h4"
            />
        </svg>
    );
}

export default Package;
