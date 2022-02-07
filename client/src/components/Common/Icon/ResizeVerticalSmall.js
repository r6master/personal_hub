import React from 'react';

function ResizeVerticalSmall(props) {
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
                d="M15 10l-3-3-3 3m0 4l3 3 3-3"
            />
        </svg>
    );
}

export default ResizeVerticalSmall;
