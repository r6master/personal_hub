import React from 'react';

function ShieldCross(props) {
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
                d="M10 10l4 4m-4 0l4-4m-2-7L4 7c0 5.193 2.784 12.51 8 14 5.216-1.49 8-8.807 8-14l-8-4z"
            />
        </svg>
    );
}

export default ShieldCross;
