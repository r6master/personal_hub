import React from 'react';

function DocumentPlus(props) {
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
                d="M5 3v-.75a.75.75 0 00-.75.75H5zm14 18v.75a.75.75 0 00.75-.75H19zM5 21h-.75c0 .414.336.75.75.75V21zm9-18l.53-.53a.75.75 0 00-.53-.22V3zm5 5h.75a.75.75 0 00-.22-.53L19 8zm-6.25 3a.75.75 0 00-1.5 0h1.5zm-1.5 6a.75.75 0 001.5 0h-1.5zM9 13.25a.75.75 0 000 1.5v-1.5zm6 1.5a.75.75 0 000-1.5v1.5zm4 5.5H5v1.5h14v-1.5zM5.75 21V3h-1.5v18h1.5zM5 3.75h9v-1.5H5v1.5zM18.25 8v13h1.5V8h-1.5zm-4.78-4.47l5 5 1.06-1.06-5-5-1.06 1.06zM12.25 3v4h1.5V3h-1.5zM15 9.75h4v-1.5h-4v1.5zM12.25 7A2.75 2.75 0 0015 9.75v-1.5c-.69 0-1.25-.56-1.25-1.25h-1.5zm-1 4v6h1.5v-6h-1.5zM9 14.75h6v-1.5H9v1.5z"
            />
        </svg>
    );
}

export default DocumentPlus;
