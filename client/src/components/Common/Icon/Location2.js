import React from 'react';

function Location2(props) {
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
                d="M12 3v18m-9-9h18m-2 0a7 7 0 11-14 0 7 7 0 0114 0z"
            />
        </svg>
    );
}

export default Location2;
