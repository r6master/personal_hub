import React from 'react';

function Cut(props) {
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
                d="M9 18.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zm0 0L17 3m-2 15.5a2.5 2.5 0 105 0 2.5 2.5 0 00-5 0zm0 0L7 3"
            />
        </svg>
    );
}

export default Cut;
