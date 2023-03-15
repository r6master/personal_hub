import React from 'react';

function Play(props) {
    const { size } = props;

    //default data

    let iconSize = 32;

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 144 144"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle opacity="0.5" cx="72" cy="72" r="72" fill="black" />
            <path
                d="M57 47V97L99 72L57 47Z"
                fill="white"
                stroke="white"
                stroke-width="1.5"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default Play;
