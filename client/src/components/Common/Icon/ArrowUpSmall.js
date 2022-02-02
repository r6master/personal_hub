import React from 'react';

function ArrowUpSmall(props) {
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
                d="M12 7v10m0-10l4 4m-4-4l-4 4"
            />
        </svg>
    );
}

export default ArrowUpSmall;
