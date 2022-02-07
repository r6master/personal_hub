import React from 'react';

function ArrowUp(props) {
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
                d="M12 4v16m0-16l6 6m-6-6l-6 6"
            />
        </svg>
    );
}

export default ArrowUp;
