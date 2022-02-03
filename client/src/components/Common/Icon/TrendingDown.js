import React from 'react';

function TrendingDown(props) {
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
                d="M21 17l-8-8-4 4-6-6m18 10h-6m6 0v-6"
            />
        </svg>
    );
}

export default TrendingDown;
