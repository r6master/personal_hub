import React from 'react';

function Grid(props) {
    const { size, color } = props;
    return (
        <svg
            width={size || '16'}
            height={size || '16'}
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M1.25 0.5C0.835786 0.5 0.5 0.835786 0.5 1.25V6.5C0.5 6.91421 0.835786 7.25 1.25 7.25H6.5C6.91421 7.25 7.25 6.91421 7.25 6.5V1.25C7.25 0.835786 6.91421 0.5 6.5 0.5H1.25ZM2 5.75V2H5.75V5.75H2Z"
                fill={color || '#596777'}
            />
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M9.5 0.5C9.08579 0.5 8.75 0.835786 8.75 1.25V6.5C8.75 6.91421 9.08579 7.25 9.5 7.25H14.75C15.1642 7.25 15.5 6.91421 15.5 6.5V1.25C15.5 0.835786 15.1642 0.5 14.75 0.5H9.5ZM10.25 5.75V2H14V5.75H10.25Z"
                fill={color || '#596777'}
            />
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M8.75 9.5C8.75 9.08579 9.08579 8.75 9.5 8.75H14.75C15.1642 8.75 15.5 9.08579 15.5 9.5V14.75C15.5 15.1642 15.1642 15.5 14.75 15.5H9.5C9.08579 15.5 8.75 15.1642 8.75 14.75V9.5ZM10.25 10.25V14H14V10.25H10.25Z"
                fill={color || '#596777'}
            />
            <path
                fill-rule="evenodd"
                clip-rule="evenodd"
                d="M1.25 8.75C0.835786 8.75 0.5 9.08579 0.5 9.5V14.75C0.5 15.1642 0.835786 15.5 1.25 15.5H6.5C6.91421 15.5 7.25 15.1642 7.25 14.75V9.5C7.25 9.08579 6.91421 8.75 6.5 8.75H1.25ZM2 14V10.25H5.75V14H2Z"
                fill={color || '#596777'}
            />
        </svg>
    );
}

export default Grid;
