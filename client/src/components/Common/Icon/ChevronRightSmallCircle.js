import React from 'react';

function ChevronRightSmallCircle(props) {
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
                d="M9.47 16.47a.75.75 0 101.06 1.06l-1.06-1.06zM15 12l.53.53a.75.75 0 000-1.06L15 12zm-4.47-5.53a.75.75 0 10-1.06 1.06l1.06-1.06zm0 11.06l5-5-1.06-1.06-5 5 1.06 1.06zm5-6.06l-5-5-1.06 1.06 5 5 1.06-1.06zm4.72.53A8.25 8.25 0 0112 20.25v1.5c5.385 0 9.75-4.365 9.75-9.75h-1.5zM12 20.25A8.25 8.25 0 013.75 12h-1.5c0 5.385 4.365 9.75 9.75 9.75v-1.5zM3.75 12A8.25 8.25 0 0112 3.75v-1.5c-5.385 0-9.75 4.365-9.75 9.75h1.5zM12 3.75A8.25 8.25 0 0120.25 12h1.5c0-5.385-4.365-9.75-9.75-9.75v1.5z"
            />
        </svg>
    );
}

export default ChevronRightSmallCircle;
