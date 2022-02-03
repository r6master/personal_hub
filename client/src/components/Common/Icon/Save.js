import React from 'react';

function Save(props) {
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
                d="M15 20v-5H9v5M20 9.828V18a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h8.172a2 2 0 011.414.586l3.828 3.828A2 2 0 0120 9.828z"
            />
        </svg>
    );
}

export default Save;
