import React from 'react';

function Flag3(props) {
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
                d="M5 3l.317-.68A.75.75 0 004.25 3H5zm-.75 18a.75.75 0 001.5 0h-1.5zM5 17h-.75a.75.75 0 001.067.68L5 17zm15-7l.317.68a.75.75 0 000-1.36L20 10zM4.25 3v18h1.5V3h-1.5zm1.067 14.68l15-7-.634-1.36-15 7 .634 1.36zm15-8.36l-15-7-.634 1.36 15 7 .634-1.36zM5.75 17V3h-1.5v14h1.5z"
            />
        </svg>
    );
}

export default Flag3;
