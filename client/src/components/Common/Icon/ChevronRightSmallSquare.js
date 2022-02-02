import React from 'react';

function ChevronRightSmallSquare(props) {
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
                d="M9.47 16.47a.75.75 0 101.06 1.06l-1.06-1.06zM15 12l.53.53a.75.75 0 000-1.06L15 12zm-4.47-5.53a.75.75 0 10-1.06 1.06l1.06-1.06zM4 4v-.75a.75.75 0 00-.75.75H4zm16 0h.75a.75.75 0 00-.75-.75V4zm0 16v.75a.75.75 0 00.75-.75H20zM4 20h-.75c0 .414.336.75.75.75V20zm6.53-2.47l5-5-1.06-1.06-5 5 1.06 1.06zm5-6.06l-5-5-1.06 1.06 5 5 1.06-1.06zM4 4.75h16v-1.5H4v1.5zM19.25 4v16h1.5V4h-1.5zM20 19.25H4v1.5h16v-1.5zM4.75 20V4h-1.5v16h1.5z"
            />
        </svg>
    );
}

export default ChevronRightSmallSquare;
