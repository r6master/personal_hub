import React from 'react';

function UsersMore(props) {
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
                d="M18 19v-1a4 4 0 00-4-4h-4a4 4 0 00-4 4v1m17 0v-1a4 4 0 00-4-4h-.5M1 19v-1a4 4 0 014-4h.5M17 11a3 3 0 100-6M7 11a3 3 0 010-6m8 3a3 3 0 11-6 0 3 3 0 016 0z"
            />
        </svg>
    );
}

export default UsersMore;
