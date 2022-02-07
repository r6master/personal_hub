import React from 'react';

function Edit1(props) {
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
                d="M4 16l-.53-.53-.22.22V16H4zM17 3l.53-.53a.75.75 0 00-1.06 0L17 3zm4 4l.53.53a.75.75 0 000-1.06L21 7zM8 20v.75h.31l.22-.22L8 20zm-4 0h-.75c0 .414.336.75.75.75V20zm.53-3.47l13-13-1.06-1.06-13 13 1.06 1.06zm11.94-13l4 4 1.06-1.06-4-4-1.06 1.06zm4 2.94l-13 13 1.06 1.06 13-13-1.06-1.06zM8 19.25H4v1.5h4v-1.5zM4.75 20v-4h-1.5v4h1.5zm8.72-13.47l4 4 1.06-1.06-4-4-1.06 1.06z"
            />
        </svg>
    );
}

export default Edit1;
