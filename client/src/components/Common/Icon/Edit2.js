import React from 'react';

function Edit2(props) {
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
                d="M4 16l-.53-.53a.75.75 0 00-.22.53H4zM17 3l.53-.53a.75.75 0 00-1.06 0L17 3zm4 4l.53.53a.75.75 0 000-1.06L21 7zM8 20v.75a.75.75 0 00.53-.22L8 20zm-4 0h-.75c0 .414.336.75.75.75V20zm8-.75a.75.75 0 000 1.5v-1.5zm8.5 1.5a.75.75 0 000-1.5v1.5zM4.53 16.53l13-13-1.06-1.06-13 13 1.06 1.06zm11.94-13l4 4 1.06-1.06-4-4-1.06 1.06zm4 2.94l-13 13 1.06 1.06 13-13-1.06-1.06zM8 19.25H4v1.5h4v-1.5zM4.75 20v-4h-1.5v4h1.5zm8.72-13.47l4 4 1.06-1.06-4-4-1.06 1.06zM12 20.75h8.5v-1.5H12v1.5z"
            />
        </svg>
    );
}

export default Edit2;
