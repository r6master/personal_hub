import React from 'react';

function Alarm(props) {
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
                d="M18 3l3 3M3 6l3-3m6 6v4l2 2m6-2a8 8 0 11-16 0 8 8 0 0116 0z"
            />
        </svg>
    );
}

export default Alarm;
