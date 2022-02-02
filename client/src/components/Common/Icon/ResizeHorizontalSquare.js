import React from 'react';

function ResizeHorizontalSquare(props) {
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
                d="M10.53 9.53a.75.75 0 10-1.06-1.06l1.06 1.06zM7 12l-.53-.53a.75.75 0 000 1.06L7 12zm2.47 3.53a.75.75 0 101.06-1.06l-1.06 1.06zm4-1.06a.75.75 0 101.06 1.06l-1.06-1.06zM17 12l.53.53a.75.75 0 000-1.06L17 12zm-2.47-3.53a.75.75 0 10-1.06 1.06l1.06-1.06zM4 4v-.75a.75.75 0 00-.75.75H4zm16 0h.75a.75.75 0 00-.75-.75V4zm0 16v.75a.75.75 0 00.75-.75H20zM4 20h-.75c0 .414.336.75.75.75V20zM9.47 8.47l-3 3 1.06 1.06 3-3-1.06-1.06zm-3 4.06l3 3 1.06-1.06-3-3-1.06 1.06zm8.06 3l3-3-1.06-1.06-3 3 1.06 1.06zm3-4.06l-3-3-1.06 1.06 3 3 1.06-1.06zM4 4.75h16v-1.5H4v1.5zM19.25 4v16h1.5V4h-1.5zM20 19.25H4v1.5h16v-1.5zM4.75 20V4h-1.5v16h1.5z"
            />
        </svg>
    );
}

export default ResizeHorizontalSquare;
