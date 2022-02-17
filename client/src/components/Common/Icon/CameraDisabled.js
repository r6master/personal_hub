import React from 'react';

function CameraDisabled(props) {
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
                d="M11.66 15.98a3.001 3.001 0 01-2.64-2.626M9.5 5h5a1 1 0 011 1 1 1 0 001 1H19a2 2 0 012 2v7.5M3.5 7.677C3.189 8.03 3 8.493 3 9v8a2 2 0 002 2h9.5M3 3l18 18"
            />
        </svg>
    );
}

export default CameraDisabled;
