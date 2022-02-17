import React from 'react';

function ArrowLeftSmall(props) {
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
                d="M7 12h10M7 12l4-4m-4 4l4 4"
            />
        </svg>
    );
}

export default ArrowLeftSmall;
