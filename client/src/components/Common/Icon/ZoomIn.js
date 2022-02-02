import React from 'react';

function ZoomIn(props) {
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
                d="M19.47 20.53a.75.75 0 101.06-1.06l-1.06 1.06zM10.75 7a.75.75 0 00-1.5 0h1.5zm-1.5 6a.75.75 0 001.5 0h-1.5zM7 9.25a.75.75 0 000 1.5v-1.5zm6 1.5a.75.75 0 000-1.5v1.5zm3.25-.75A6.25 6.25 0 0110 16.25v1.5A7.75 7.75 0 0017.75 10h-1.5zM10 16.25A6.25 6.25 0 013.75 10h-1.5A7.75 7.75 0 0010 17.75v-1.5zM3.75 10A6.25 6.25 0 0110 3.75v-1.5A7.75 7.75 0 002.25 10h1.5zM10 3.75A6.25 6.25 0 0116.25 10h1.5A7.75 7.75 0 0010 2.25v1.5zm10.53 15.72l-5-5-1.06 1.06 5 5 1.06-1.06zM9.25 7v6h1.5V7h-1.5zM7 10.75h6v-1.5H7v1.5z"
            />
        </svg>
    );
}

export default ZoomIn;
