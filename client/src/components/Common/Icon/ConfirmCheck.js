import React from 'react';

function ConfirmCheck(props) {
    const { color, size } = props;

    let iconColor = '#6FCD5F';
    let iconSize = 24;

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={iconSize}
            height={iconSize}
            fill="none"
            viewBox="0 0 24 24"
        >
            <path
                fill={iconColor}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M17.7071 9.70711C18.0976 9.31658 18.0976 8.68342 17.7071 8.29289C17.3166 7.90237 16.6834 7.90237 16.2929 8.29289L17.7071 9.70711ZM9.99998 16L9.29288 16.7071C9.6834 17.0977 10.3166 17.0977 10.7071 16.7071L9.99998 16ZM7.70704 12.2929C7.31652 11.9024 6.68335 11.9024 6.29283 12.2929C5.90231 12.6834 5.90231 13.3166 6.29283 13.7071L7.70704 12.2929ZM16.2929 8.29289L9.29287 15.2929L10.7071 16.7071L17.7071 9.70711L16.2929 8.29289ZM6.29283 13.7071L9.29288 16.7071L10.7071 15.2929L7.70704 12.2929L6.29283 13.7071ZM20 12C20 16.4183 16.4183 20 12 20V22C17.5228 22 22 17.5228 22 12H20ZM12 20C7.58172 20 4 16.4183 4 12H2C2 17.5228 6.47715 22 12 22V20ZM4 12C4 7.58172 7.58172 4 12 4V2C6.47715 2 2 6.47715 2 12H4ZM12 4C16.4183 4 20 7.58172 20 12H22C22 6.47715 17.5228 2 12 2V4Z"
            />
        </svg>
    );
}

export default ConfirmCheck;
