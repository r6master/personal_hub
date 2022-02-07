import React from 'react';

function Creditcard(props) {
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
                d="M6 14.25a.75.75 0 000 1.5v-1.5zm3.5 1.5a.75.75 0 000-1.5v1.5zm-4.5-9h14v-1.5H5v1.5zM20.25 8v8h1.5V8h-1.5zM19 17.25H5v1.5h14v-1.5zM3.75 16V8h-1.5v8h1.5zM5 17.25c-.69 0-1.25-.56-1.25-1.25h-1.5A2.75 2.75 0 005 18.75v-1.5zM20.25 16c0 .69-.56 1.25-1.25 1.25v1.5A2.75 2.75 0 0021.75 16h-1.5zM19 6.75c.69 0 1.25.56 1.25 1.25h1.5A2.75 2.75 0 0019 5.25v1.5zM5 5.25A2.75 2.75 0 002.25 8h1.5c0-.69.56-1.25 1.25-1.25v-1.5zm-2 5.5h18v-1.5H3v1.5zm3 5h3.5v-1.5H6v1.5z"
            />
        </svg>
    );
}

export default Creditcard;
