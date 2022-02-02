import React from 'react';

function Cart4(props) {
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
                d="M17 17a2 2 0 100 4 2 2 0 000-4zm0 0H7.367a1 1 0 01-.99-.859L6.071 14M2 3h2.5l.286 2m0 0H21l-3 9H6.071M4.786 5l1.285 9M11 19a2 2 0 11-4 0 2 2 0 014 0z"
            />
        </svg>
    );
}

export default Cart4;
