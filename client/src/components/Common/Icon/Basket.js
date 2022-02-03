import React from 'react';

function Basket(props) {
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
                d="M3 10h18M3 10l2 10h14l2-10M3 10l6-6m12 6l-6-6"
            />
        </svg>
    );
}

export default Basket;
