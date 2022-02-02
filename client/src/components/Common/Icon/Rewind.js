import React from 'react';

function Rewind(props) {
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
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M12 13.8l7 4.2V6l-7 4.2m0 7.8V6l-9 6 9 6z"
            />
        </svg>
    );
}

export default Rewind;
