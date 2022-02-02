import React from 'react';

function PhoneDown(props) {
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
                d="M3.765 15.764l-1.656-1.656c-.636-.63-.595-1.728.101-2.31 5.512-5.52 14.107-5.48 19.582.003.694.578.735 1.671.103 2.304l-1.66 1.66c-.265.27-.62.436-.998.464-1.075.082-3.133-1.231-3.66-2.044-.412-.635-.25-1.529-.25-2.245a12.502 12.502 0 00-6.63.007c0 .716.159 1.609-.254 2.245-.529.815-2.598 2.14-3.675 2.051a1.56 1.56 0 01-1.003-.48z"
            />
        </svg>
    );
}

export default PhoneDown;
