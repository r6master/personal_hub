import React from 'react';

function ArrowRightSmall(props) {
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
                d="M17 12H7m10 0l-4 4m4-4l-4-4"
            />
        </svg>
    );
}

export default ArrowRightSmall;
