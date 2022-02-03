import React from 'react';

function Filters1(props) {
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
                stroke-width="1.5"
                d="M19 14a2 2 0 100-4m0 4a2 2 0 110-4m0 4v6m0-10V4m-7 12a2 2 0 100 4 2 2 0 000-4zm0 0V4M5 8a2 2 0 100-4 2 2 0 000 4zm0 0v12"
            />
        </svg>
    );
}

export default Filters1;
