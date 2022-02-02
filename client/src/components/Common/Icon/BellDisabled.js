import React from 'react';

function BellDisabled(props) {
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
                d="M8.42 4.184A6 6 0 0118 9c0 2.232.622 4.463 1.173 6M5.945 10.187C5.623 13.755 4 17 4 17h8.5M9 17v1a3 3 0 005.83 1M3 3l18 18"
            />
        </svg>
    );
}

export default BellDisabled;
