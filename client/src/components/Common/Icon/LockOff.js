import React from 'react';

function LockOff(props) {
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
                d="M5 11v-.75a.75.75 0 00-.75.75H5zm14 0h.75a.75.75 0 00-.75-.75V11zm0 10v.75a.75.75 0 00.75-.75H19zM5 21h-.75c0 .414.336.75.75.75V21zM15.25 7a.75.75 0 001.5 0h-1.5zm-8 4a.75.75 0 001.5 0h-1.5zM5 11.75h14v-1.5H5v1.5zM18.25 11v10h1.5V11h-1.5zm.75 9.25H5v1.5h14v-1.5zM5.75 21V11h-1.5v10h1.5zm3-14A3.25 3.25 0 0112 3.75v-1.5A4.75 4.75 0 007.25 7h1.5zM12 3.75A3.25 3.25 0 0115.25 7h1.5A4.75 4.75 0 0012 2.25v1.5zM7.25 7v4h1.5V7h-1.5z"
            />
        </svg>
    );
}

export default LockOff;
