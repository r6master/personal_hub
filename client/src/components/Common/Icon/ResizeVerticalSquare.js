import React from 'react';

function ResizeVerticalSquare(props) {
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
                d="M14.47 10.53a.75.75 0 101.06-1.06l-1.06 1.06zM12 7l.53-.53a.75.75 0 00-1.06 0L12 7zM8.47 9.47a.75.75 0 101.06 1.06L8.47 9.47zm1.06 4a.75.75 0 00-1.06 1.06l1.06-1.06zM12 17l-.53.53a.75.75 0 001.06 0L12 17zm3.53-2.47a.75.75 0 10-1.06-1.06l1.06 1.06zM4 4v-.75a.75.75 0 00-.75.75H4zm16 0h.75a.75.75 0 00-.75-.75V4zm0 16v.75a.75.75 0 00.75-.75H20zM4 20h-.75c0 .414.336.75.75.75V20zM15.53 9.47l-3-3-1.06 1.06 3 3 1.06-1.06zm-4.06-3l-3 3 1.06 1.06 3-3-1.06-1.06zm-3 8.06l3 3 1.06-1.06-3-3-1.06 1.06zm4.06 3l3-3-1.06-1.06-3 3 1.06 1.06zM4 4.75h16v-1.5H4v1.5zM19.25 4v16h1.5V4h-1.5zM20 19.25H4v1.5h16v-1.5zM4.75 20V4h-1.5v16h1.5z"
            />
        </svg>
    );
}

export default ResizeVerticalSquare;
