import React from 'react';

function AtEmail(props) {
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
                d="M15.857 12a3.857 3.857 0 11-7.714 0 3.857 3.857 0 017.714 0zm0 0v1.286a2.571 2.571 0 005.143 0V12a9 9 0 10-3.857 7.387"
            />
        </svg>
    );
}

export default AtEmail;
