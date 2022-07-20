import React from 'react';

function ThickPlus(props) {
    const { color, size } = props;
    return (
        <svg
            width={size || '18'}
            height={size || '18'}
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M10 2C10 1.44772 9.55229 1 9 1C8.44772 1 8 1.44772 8 2V8H2C1.44772 8 1 8.44772 1 9C1 9.55229 1.44772 10 2 10H8V16C8 16.5523 8.44772 17 9 17C9.55229 17 10 16.5523 10 16V10H16C16.5523 10 17 9.55229 17 9C17 8.44772 16.5523 8 16 8H10V2Z"
                fill={color || '#F3F4F5'}
                stroke={color || '#F3F4F5'}
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default ThickPlus;
