import React from 'react';

function Send2(props) {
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
                d="M20 4L3 11l7 3M20 4l-7 17-3-7M20 4L10 14"
            />
        </svg>
    );
}

export default Send2;
