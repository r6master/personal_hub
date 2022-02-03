import React from 'react';

function Redo(props) {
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
                d="M21 9v6m0 0h-6m6 0l-2.64-2.37a9 9 0 00-14.574 2.692"
            />
        </svg>
    );
}

export default Redo;
