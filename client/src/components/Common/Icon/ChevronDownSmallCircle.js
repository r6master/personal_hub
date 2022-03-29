import React from 'react';

function ChevronDownSmallCircle(props) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                fill={props.color}
                d="M7.53 9.47a.75.75 0 00-1.06 1.06l1.06-1.06zM12 15l-.53.53a.75.75 0 001.06 0L12 15zm5.53-4.47a.75.75 0 10-1.06-1.06l1.06 1.06zm-11.06 0l5 5 1.06-1.06-5-5-1.06 1.06zm6.06 5l5-5-1.06-1.06-5 5 1.06 1.06zM20.25 12A8.25 8.25 0 0112 20.25v1.5c5.385 0 9.75-4.365 9.75-9.75h-1.5zM12 20.25A8.25 8.25 0 013.75 12h-1.5c0 5.385 4.365 9.75 9.75 9.75v-1.5zM3.75 12A8.25 8.25 0 0112 3.75v-1.5c-5.385 0-9.75 4.365-9.75 9.75h1.5zM12 3.75A8.25 8.25 0 0120.25 12h1.5c0-5.385-4.365-9.75-9.75-9.75v1.5z"
            />
        </svg>
    );
}

export default ChevronDownSmallCircle;
