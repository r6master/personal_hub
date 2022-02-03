import React from 'react';

function Share1(props) {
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
                stroke-width="1.5"
                d="M15.316 16.658l-6.622-3.311m-.01-2.69l6.629-3.313M21 18a3 3 0 11-6 0 3 3 0 016 0zm0-12a3 3 0 11-6 0 3 3 0 016 0zM9 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
        </svg>
    );
}

export default Share1;
