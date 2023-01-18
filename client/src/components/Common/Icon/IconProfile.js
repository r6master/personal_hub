import React from 'react';

function IconProfile(props) {
    const { width, height } = props;

    //default data
    let iconWidth = 24;
    let iconHeight = 24;

    if (width) {
        iconWidth = width;
    }

    if (height) {
        iconHeight = height;
    }

    return (
        <svg
            width={iconWidth}
            height={iconHeight}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M19.1109 20V18.2222C19.1109 17.2792 18.7363 16.3748 18.0695 15.708C17.4027 15.0412 16.4983 14.6666 15.5553 14.6666H8.44423C7.50124 14.6666 6.59687 15.0412 5.93007 15.708C5.26327 16.3748 4.88867 17.2792 4.88867 18.2222V20"
                stroke="#4C4C4C"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
            <path
                d="M11.9999 11.1111C13.9636 11.1111 15.5554 9.51924 15.5554 7.55556C15.5554 5.59188 13.9636 4 11.9999 4C10.0362 4 8.44434 5.59188 8.44434 7.55556C8.44434 9.51924 10.0362 11.1111 11.9999 11.1111Z"
                stroke="#4C4C4C"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    );
}

export default IconProfile;
