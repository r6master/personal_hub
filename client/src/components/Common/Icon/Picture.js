import React from 'react';

function Picture(props) {
    const { size, color } = props;

    //default data
    let iconColor = '#4C4C4C';
    let iconSize = 20;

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
            viewBox="0 0 20 20"
        >
            <path
                strokeWidth="1.5"
                strokeLinejoin="round"
                stroke={iconColor}
                d="M3.33325 15.0007L6.32141 12.0125C6.97228 11.3616 8.02756 11.3616 8.67843 12.0125L8.82141 12.1555C9.47228 12.8063 10.5276 12.8063 11.1784 12.1555L12.9881 10.3458C13.6389 9.69495 14.6942 9.69495 15.3451 10.3458L16.6666 11.6673M4.16659 16.6673H15.8333C16.2935 16.6673 16.6666 16.2942 16.6666 15.834V4.16732C16.6666 3.70708 16.2935 3.33398 15.8333 3.33398H4.16659C3.70635 3.33398 3.33325 3.70708 3.33325 4.16732V15.834C3.33325 16.2942 3.70635 16.6673 4.16659 16.6673ZM8.90909 7.37232C8.90909 8.22148 8.21992 8.91065 7.37075 8.91065C6.52242 8.91065 5.83325 8.22148 5.83325 7.37232C5.83325 6.52315 6.52242 5.83398 7.37075 5.83398C8.21992 5.83398 8.90909 6.52315 8.90909 7.37232Z"
            />
        </svg>
    );
}

export default Picture;
