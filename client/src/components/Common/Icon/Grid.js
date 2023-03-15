import React from 'react';

function Grid(props) {
    const { size, color } = props;
    return (
        <svg
            width={size || '32'}
            height={size || '32'}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M9.25 8.5C8.83579 8.5 8.5 8.83579 8.5 9.25V14.5C8.5 14.9142 8.83579 15.25 9.25 15.25H14.5C14.9142 15.25 15.25 14.9142 15.25 14.5V9.25C15.25 8.83579 14.9142 8.5 14.5 8.5H9.25ZM10 13.75V10H13.75V13.75H10Z"
                fill={color || '#4c4c4c'}
            />
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M17.5 8.5C17.0858 8.5 16.75 8.83579 16.75 9.25V14.5C16.75 14.9142 17.0858 15.25 17.5 15.25H22.75C23.1642 15.25 23.5 14.9142 23.5 14.5V9.25C23.5 8.83579 23.1642 8.5 22.75 8.5H17.5ZM18.25 13.75V10H22V13.75H18.25Z"
                fill={color || '#4c4c4c'}
            />
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M16.75 17.5C16.75 17.0858 17.0858 16.75 17.5 16.75H22.75C23.1642 16.75 23.5 17.0858 23.5 17.5V22.75C23.5 23.1642 23.1642 23.5 22.75 23.5H17.5C17.0858 23.5 16.75 23.1642 16.75 22.75V17.5ZM18.25 18.25V22H22V18.25H18.25Z"
                fill={color || '#4c4c4c'}
            />
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M9.25 16.75C8.83579 16.75 8.5 17.0858 8.5 17.5V22.75C8.5 23.1642 8.83579 23.5 9.25 23.5H14.5C14.9142 23.5 15.25 23.1642 15.25 22.75V17.5C15.25 17.0858 14.9142 16.75 14.5 16.75H9.25ZM10 22V18.25H13.75V22H10Z"
                fill={color || '#4c4c4c'}
            />
        </svg>
    );
}

export default Grid;
