import React from 'react';

function ShieldCheck(props) {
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
                d="M15 10l-4 4-2-2m3-9L4 7c0 5.193 2.784 12.51 8 14 5.216-1.49 8-8.807 8-14l-8-4z"
            />
        </svg>
    );
}

export default ShieldCheck;
