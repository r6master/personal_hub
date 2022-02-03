import React from 'react';

function UserWarning(props) {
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
                d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M20 7v3.5m0 2.5v.01M16 7a4 4 0 11-8 0 4 4 0 018 0z"
            />
        </svg>
    );
}

export default UserWarning;
