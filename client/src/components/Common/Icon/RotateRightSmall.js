import React from 'react';

function RotateRightSmall(props) {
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
                d="M16 7v3m0 0h-3m3 0c-1.083-.767-2.078-1.769-3.442-1.961a4 4 0 103.215 5.29"
            />
        </svg>
    );
}

export default RotateRightSmall;
