import React from 'react';

function Globe1(props) {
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
                stroke-width="1.5"
                d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9s4-3 4-9-4-9-4-9m0 18s-4-3-4-9 4-9 4-9m-9 9a9 9 0 019-9"
            />
        </svg>
    );
}

export default Globe1;
