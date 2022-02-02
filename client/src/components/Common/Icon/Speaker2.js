import React from 'react';

function Speaker2(props) {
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
                d="M16 9c.5.5 1 1.5 1 3s-.5 2.5-1 3m3-9c1.5 1.5 2 4 2 6s-.5 4.5-2 6M13 3L7 8H5a2 2 0 00-2 2v4a2 2 0 002 2h2l6 5V3z"
            />
        </svg>
    );
}

export default Speaker2;
