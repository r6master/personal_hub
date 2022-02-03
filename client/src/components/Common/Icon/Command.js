import React from 'react';

function Command(props) {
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
                d="M9 9h6M9 9v6m0-6V6a3 3 0 10-3 3h3zm6 0v6m0-6h3a3 3 0 10-3-3v3zm0 6H9m6 0v3a3 3 0 103-3h-3zm-6 0H6a3 3 0 103 3v-3z"
            />
        </svg>
    );
}

export default Command;
