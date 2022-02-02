import React from 'react';

function TrendingUp(props) {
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
                d="M21 7l-8 8-4-4-6 6M21 7h-6m6 0v6"
            />
        </svg>
    );
}

export default TrendingUp;
