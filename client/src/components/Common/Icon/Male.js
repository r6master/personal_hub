import React from 'react';

function Male(props) {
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
                d="M12 11a5 5 0 100 10 5 5 0 000-10zm0 0V3m0 0l4 4m-4-4L8 7"
            />
        </svg>
    );
}

export default Male;
