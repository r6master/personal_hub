import React from 'react';

function SearchClear(props) {
    const { size } = props;

    //default data
    let iconSize = 16;

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <circle cx="8.00024" cy="7.99994" r="8" fill="#B8BEC5" />
            <path
                d="M10.6668 5.33313L5.3335 10.6665M5.33351 5.33313L10.6668 10.6665"
                stroke="white"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default SearchClear;
