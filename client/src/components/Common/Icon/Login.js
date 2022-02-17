import React from 'react';

function Login(props) {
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
                d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4m1-8H3m12 0l-4 4m4-4l-4-4"
            />
        </svg>
    );
}

export default Login;
