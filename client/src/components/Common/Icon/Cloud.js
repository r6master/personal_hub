import React from 'react';

function Cloud(props) {
    const { color, size } = props;

    //default data
    let iconColor = 'black';
    let iconSize = 24;

    if (color) {
        iconColor = color;
    }

    if (size) {
        iconSize = size;
    }

    return (
        <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 25"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M7 11.5V10.5C7 7.73858 9.23858 5.5 12 5.5C14.7614 5.5 17 7.73858 17 10.5V11.5C19.2091 11.5 21 13.2909 21 15.5C21 17.7091 19.2091 19.5 17 19.5M7 11.5C4.79086 11.5 3 13.2909 3 15.5C3 17.7091 4.79086 19.5 7 19.5M7 11.5C8.01445 11.5 8.94069 11.8776 9.64582 12.5"
                stroke={iconColor}
                strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"
            />
        </svg>
    );
}

export default Cloud;
