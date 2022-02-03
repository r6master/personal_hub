import React from 'react';

function ResizeHorizontalSmall(props) {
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
                d="M10 9l-3 3 3 3m4 0l3-3-3-3"
            />
        </svg>
    );
}

export default ResizeHorizontalSmall;
