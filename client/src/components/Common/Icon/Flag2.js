import React from 'react';

function Flag2(props) {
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
                d="M4 4v-.75h-.75V4H4zm-.75 17a.75.75 0 001.5 0h-1.5zM20 4l.53.53A.75.75 0 0020 3.25V4zm0 10v.75a.75.75 0 00.53-1.28L20 14zM4 14h-.75c0 .414.336.75.75.75V14zm11-5l-.53-.53a.75.75 0 000 1.06L15 9zM3.25 4v17h1.5V4h-1.5zm.75.75h16v-1.5H4v1.5zm16 8.5H4v1.5h16v-1.5zM4.75 14V4h-1.5v10h1.5zM19.47 3.47l-5 5 1.06 1.06 5-5-1.06-1.06zm-5 6.06l5 5 1.06-1.06-5-5-1.06 1.06z"
            />
        </svg>
    );
}

export default Flag2;
