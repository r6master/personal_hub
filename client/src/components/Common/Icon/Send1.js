import React from 'react';

function Send1(props) {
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
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M20 4L3 11l7 3 3 7 7-17z"
            />
        </svg>
    );
}

export default Send1;
