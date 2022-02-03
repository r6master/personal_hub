import React from 'react';

function WarningSquare(props) {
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
                d="M12.75 7a.75.75 0 00-1.5 0h1.5zm-1.5 7a.75.75 0 001.5 0h-1.5zm1.5 2.99a.75.75 0 00-1.5 0h1.5zm-1.5.01a.75.75 0 001.5 0h-1.5zM4 4v-.75a.75.75 0 00-.75.75H4zm16 0h.75a.75.75 0 00-.75-.75V4zm0 16v.75a.75.75 0 00.75-.75H20zM4 20h-.75c0 .414.336.75.75.75V20zm7.25-13v7h1.5V7h-1.5zm0 9.99V17h1.5v-.01h-1.5zM4 4.75h16v-1.5H4v1.5zM19.25 4v16h1.5V4h-1.5zM20 19.25H4v1.5h16v-1.5zM4.75 20V4h-1.5v16h1.5z"
            />
        </svg>
    );
}

export default WarningSquare;
