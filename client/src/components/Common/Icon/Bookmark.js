import React from 'react';

function Bookmark(props) {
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
                d="M6 6a2 2 0 012-2h8a2 2 0 012 2v15l-6-6-6 6V6z"
            />
        </svg>
    );
}

export default Bookmark;
