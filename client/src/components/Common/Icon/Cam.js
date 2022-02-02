import React from 'react';

function Cam(props) {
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
                d="M16 9l5-2v10l-5-2M4 18.5h11a1 1 0 001-1v-11a1 1 0 00-1-1H4a1 1 0 00-1 1v11a1 1 0 001 1z"
            />
        </svg>
    );
}

export default Cam;
