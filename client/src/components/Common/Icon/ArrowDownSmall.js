import React from 'react';

function ArrowDownSmall(props) {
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
                d="M12 17V7m0 10l-4-4m4 4l4-4"
            />
        </svg>
    );
}

export default ArrowDownSmall;
