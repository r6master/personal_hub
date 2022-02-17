import React from 'react';

function ChevronUpSmallSquare(props) {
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
                d="M16.47 14.53a.75.75 0 101.06-1.06l-1.06 1.06zM12 9l.53-.53a.75.75 0 00-1.06 0L12 9zm-5.53 4.47a.75.75 0 101.06 1.06l-1.06-1.06zM4 4v-.75a.75.75 0 00-.75.75H4zm16 0h.75a.75.75 0 00-.75-.75V4zm0 16v.75a.75.75 0 00.75-.75H20zM4 20h-.75c0 .414.336.75.75.75V20zm13.53-6.53l-5-5-1.06 1.06 5 5 1.06-1.06zm-6.06-5l-5 5 1.06 1.06 5-5-1.06-1.06zM4 4.75h16v-1.5H4v1.5zM19.25 4v16h1.5V4h-1.5zM20 19.25H4v1.5h16v-1.5zM4.75 20V4h-1.5v16h1.5z"
            />
        </svg>
    );
}

export default ChevronUpSmallSquare;
