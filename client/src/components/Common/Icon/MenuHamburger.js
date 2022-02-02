import React from 'react';

function MenuHamburger(props) {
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
                d="M4 7h16M4 12h16M4 17h16"
            />
        </svg>
    );
}

export default MenuHamburger;
