import React from 'react';

function Sound1(props) {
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
                d="M12 9v6m-3-4v2m-3-3v4m-3-3v2m12-7v12m3-8v4m3-3v2"
            />
        </svg>
    );
}

export default Sound1;
