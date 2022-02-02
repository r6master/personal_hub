import React from 'react';

function Capsule(props) {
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
                d="M8.429 8.571l-3.536 3.536a5 5 0 007.071 7.07l3.536-3.535m-7.071-7.07l3.535-3.536a5 5 0 117.071 7.07L15.5 15.643m-7.071-7.07l7.071 7.07"
            />
        </svg>
    );
}

export default Capsule;
