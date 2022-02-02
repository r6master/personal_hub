import React from 'react';

function Upload(props) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                stroke={props.color}
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M7 9V8a5 5 0 0110 0v1a4 4 0 012 7.465M7 9a4 4 0 00-2 7.465M7 9c.433 0 .85.069 1.24.196M12 11v10m0-10l4 4m-4-4l-4 4"
            />
        </svg>
    );
}

export default Upload;
