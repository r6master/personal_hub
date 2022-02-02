import React from 'react';

function Home1(props) {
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
                d="M4 10l8-7 8 7v10h-5v-4a3 3 0 00-6 0v4H4V10z"
            />
        </svg>
    );
}

export default Home1;
