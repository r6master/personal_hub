import React from 'react';

function Hourglass(props) {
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
                d="M5 20h14M5 4h14M7 4v2.894a2 2 0 00.336 1.11L9.26 10.89a2 2 0 010 2.218l-1.924 2.887A2 2 0 007 17.106V20M17 4v2.894a2 2 0 01-.336 1.11L14.74 10.89a2 2 0 000 2.218l1.924 2.887a2 2 0 01.336 1.11V20"
            />
        </svg>
    );
}

export default Hourglass;
