import React from 'react';

function ArrowUpSquare(props) {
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
                d="M12 7l.53-.53a.75.75 0 00-1.06 0L12 7zm-.75 10a.75.75 0 001.5 0h-1.5zm4.22-5.47a.75.75 0 101.06-1.06l-1.06 1.06zm-8-1.06a.75.75 0 101.06 1.06l-1.06-1.06zM4 4v-.75a.75.75 0 00-.75.75H4zm16 0h.75a.75.75 0 00-.75-.75V4zm0 16v.75a.75.75 0 00.75-.75H20zM4 20h-.75c0 .414.336.75.75.75V20zm7.25-13v10h1.5V7h-1.5zm5.28 3.47l-4-4-1.06 1.06 4 4 1.06-1.06zm-5.06-4l-4 4 1.06 1.06 4-4-1.06-1.06zM4 4.75h16v-1.5H4v1.5zM19.25 4v16h1.5V4h-1.5zM20 19.25H4v1.5h16v-1.5zM4.75 20V4h-1.5v16h1.5z"
            />
        </svg>
    );
}

export default ArrowUpSquare;
