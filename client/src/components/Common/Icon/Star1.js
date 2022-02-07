import React from 'react';

function Star1(props) {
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
                d="M12 17l-6 3 1.5-6L3 9l6.5-.5L12 3l2.5 5.5L21 9l-4.5 5 1.5 6-6-3z"
            />
        </svg>
    );
}

export default Star1;
