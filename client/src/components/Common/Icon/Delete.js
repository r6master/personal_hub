import React from 'react';

function Delete(props) {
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
                d="M17 9l-6 6m0-6l6 6M9 6h11a1 1 0 011 1v10a1 1 0 01-1 1H9l-6-6 6-6z"
            />
        </svg>
    );
}

export default Delete;
