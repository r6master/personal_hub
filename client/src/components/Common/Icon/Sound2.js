import React from 'react';

function Sound2(props) {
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
                d="M12 7v10m-3-7v4M6 8v8m-3-5v2m12-9v16m3-11v6m3-4v2"
            />
        </svg>
    );
}

export default Sound2;
