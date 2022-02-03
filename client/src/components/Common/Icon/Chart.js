import React from 'react';

function Chart(props) {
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
                d="M3 12a9 9 0 109-9m-9 9a9 9 0 019-9m-9 9h9m0-9v9m0 0l6.355 6.355"
            />
        </svg>
    );
}

export default Chart;
